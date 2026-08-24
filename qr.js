/* Shared behavior for the QR landing pages (/android, /get):
   - bilingual copy (vi/en blocks pre-rendered in the HTML, JS just picks one)
   - reads STORE/ZALO_URL/PLAY_URL + track() from window.OP (set by cta.js) so this
     file never hardcodes those URLs
   - once PLAY_URL is filled in, the Android CTA switches to Google Play, and the
     dedicated /android page redirects Android visitors straight there */
(function () {
  var de = document.documentElement;
  var platform = de.getAttribute("data-qr-platform"); // "android" | "get"

  function qa(s) { return [].slice.call(document.querySelectorAll(s)); }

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
  var OP = window.OP || {};
  if (OP.PLAY_URL) {
    qa("[data-android-cta]").forEach(function (a) {
      a.href = OP.PLAY_URL;
      a.textContent = a.getAttribute("data-android-cta") === "vi" ? "Tải trên Google Play" : "Get it on Google Play";
    });
    qa("[data-android-note]").forEach(function (n) { n.hidden = true; });
    if (platform === "android" && de.classList.contains("is-android")) {
      location.replace(OP.PLAY_URL);
      return;
    }
  }

  // ---- distinct pageview event for QR-scan measurement ----
  if (typeof OP.track === "function") OP.track("qr_landing_view", { platform: platform });
})();
