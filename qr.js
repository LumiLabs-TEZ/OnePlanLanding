/* Shared behavior for the /get QR landing page:
   - bilingual copy (vi/en blocks pre-rendered in the HTML, JS just picks one)
   - reads STORE/ZALO_URL/PLAY_URL + track() from window.OP (set by cta.js) so this
     file never hardcodes those URLs
   - ?platform=ios|android forces a single-platform view (for the printed Android QR:
     /get?platform=android), on top of cta.js's own device detection which narrows
     the plain /get link to whichever platform actually opened it
   - ?platform=ios redirects straight to the App Store (already live) — no page shown
   - once PLAY_URL is filled in, the Android CTA switches to Google Play, and an
     Android device forced into the android view (?platform=android) redirects
     straight there too */
(function () {
  var de = document.documentElement;
  var OP = window.OP || {};

  function qa(s) { return [].slice.call(document.querySelectorAll(s)); }

  // ---- ?platform=ios|android forces a single platform, e.g. for the Android-only
  // printed QR (/get?platform=android). No param = device-detected (cta.js's
  // is-ios/is-android classes), no-JS = both shown. ----
  var urlPlatform = new URLSearchParams(location.search).get("platform");

  // ---- iOS is already live: ?platform=ios always sends straight to the App Store,
  // no page shown. (Unlike Android below, this doesn't need PLAY_URL-style gating —
  // the App Store link works today.) ----
  if (urlPlatform === "ios" && OP.STORE) {
    if (typeof OP.track === "function") OP.track("qr_landing_view", { platform: "ios" });
    location.replace(OP.STORE);
    return;
  }
  if (urlPlatform === "ios" || urlPlatform === "android") de.classList.add("force-" + urlPlatform);

  // ---- language: vi by default (no-JS), switch to en for non-vi browsers, or
  // whatever the visitor last picked via the toggle ----
  function applyLang(lang) {
    de.setAttribute("lang", lang);
    qa("[data-lang]").forEach(function (el) { el.hidden = el.getAttribute("data-lang") !== lang; });
    qa("[data-lang-btn]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-lang-btn") === lang); });
  }
  var saved;
  try { saved = localStorage.getItem("op_lang"); } catch (e) {}
  var browserLang = ((navigator.language || "vi").toLowerCase().indexOf("vi") === 0) ? "vi" : "en";
  applyLang(saved === "en" || saved === "vi" ? saved : browserLang);
  qa("[data-lang-btn]").forEach(function (b) {
    b.addEventListener("click", function () {
      var lang = b.getAttribute("data-lang-btn");
      applyLang(lang);
      try { localStorage.setItem("op_lang", lang); } catch (e) {}
    });
  });

  // ---- Android CTA: switch from Zalo "coming soon" to Google Play once OP.PLAY_URL
  // is filled in (single constant flip in cta.js, no page edits). The anchor keeps
  // data-zalo for cta.js's own click tracking while it still points at Zalo; once
  // it points at Play those clicks will still log as "zalo_click" until someone also
  // updates that tracking label — a cosmetic follow-up, not a functional one. ----
  var PLAY_COPY = {
    vi: { h: "Đã có trên Google Play.", sub: "Tải OnePlan Travel về máy ngay hôm nay.", cta: "Tải trên Google Play" },
    en: { h: "Now on Google Play.", sub: "Download OnePlan Travel today.", cta: "Get it on Google Play" }
  };
  if (OP.PLAY_URL) {
    qa("[data-android-cta]").forEach(function (a) {
      var lang = a.getAttribute("data-android-cta");
      a.href = OP.PLAY_URL;
      a.textContent = PLAY_COPY[lang].cta;
    });
    qa("[data-android-h]").forEach(function (h) { h.textContent = PLAY_COPY[h.getAttribute("data-android-h")].h; });
    qa("[data-android-sub]").forEach(function (s) { s.textContent = PLAY_COPY[s.getAttribute("data-android-sub")].sub; });
    if (urlPlatform === "android" && de.classList.contains("is-android")) {
      location.replace(OP.PLAY_URL);
      return;
    }
  }

  // ---- distinct pageview event for QR-scan measurement ----
  var effectivePlatform = urlPlatform === "android" ? "android"
    : de.classList.contains("is-ios") ? "ios"
    : de.classList.contains("is-android") ? "android"
    : "desktop";
  if (typeof OP.track === "function") OP.track("qr_landing_view", { platform: effectivePlatform });
})();
