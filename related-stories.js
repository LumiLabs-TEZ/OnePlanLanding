(() => {
  'use strict';
  const scene = document.querySelector('.related-stories');
  if (!scene) return;
  const vi = document.documentElement.lang === 'vi';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const engine = window.OnePlanRecommendations;
  const historyKey = 'oneplan-journal-history-v1';
  const slug = location.pathname.split('/').filter(Boolean).at(-1);
  let storage;
  try { storage = localStorage; storage.getItem(historyKey); }
  catch { try { storage = sessionStorage; } catch { /* Links still work without storage. */ } }
  function history() {
    try {
      const value = JSON.parse(storage?.getItem(historyKey) || '{}');
      const valid = new Set(engine.catalog.map(story => story.slug));
      return Object.fromEntries(['read', 'suggested'].map(key => [key, Array.isArray(value[key]) ? value[key].filter(item => valid.has(item)) : []]));
    } catch { return {read: [], suggested: []}; }
  }
  function remember(kind, slugs) {
    const value = history();
    value[kind] = [...new Set([...value[kind], ...slugs])];
    try { storage?.setItem(historyKey, JSON.stringify(value)); } catch { /* Private storage can be disabled. */ }
  }
  let suggestions = [];
  if (engine) {
    remember('read', [slug]);
    const seen = history();
    suggestions = engine.select(slug, [...seen.read, ...seen.suggested]);
    const deck = scene.querySelector('.related-deck');
    const template = deck.querySelector('.next-story-card').cloneNode(true);
    deck.replaceChildren();
    [suggestions[1], suggestions[0], suggestions[2]].forEach((story, index) => {
      if (!story) {
        const spacer = document.createElement('span');
        spacer.className = 'next-story-spacer'; spacer.setAttribute('aria-hidden', 'true'); deck.append(spacer);
        return;
      }
      const card = template.cloneNode(true), copy = vi ? story.vi : story.en;
      card.href = `${vi ? '/vi' : ''}/journal/${story.slug}/`;
      card.dataset.slot = index - 1;
      card.querySelector('.next-story-meta span:first-child').textContent = copy.label;
      card.querySelector('.next-story-meta span:last-child').textContent = String(index + 1).padStart(2, '0');
      card.querySelector('img').src = story.image;
      card.querySelector('.next-story-caption>span:first-child').textContent = copy.title;
      deck.append(card);
    });
    if (!suggestions.length) {
      scene.classList.add('is-exhausted');
      scene.querySelector('#related-title').textContent = vi ? 'Một hướng khám phá mới?' : 'A new direction?';
      scene.querySelector('.related-heading p').textContent = vi ? 'Bạn đã xem các gợi ý liên quan. Khám phá thêm những chủ đề khác trong Journal.' : 'You’ve explored these related stories. Find a different direction in the Journal.';
      const link = scene.querySelector('.related-read');
      link.href = vi ? '/vi/journal/' : '/journal/';
      link.textContent = vi ? 'Khám phá Journal ↗' : 'Explore the Journal ↗';
      return;
    }
  }
  const cards = [...scene.querySelectorAll('.next-story-card')];
  const center = cards.find(card => card.dataset.slot === '0');
  scene.querySelector('.related-read').href = center.href;
  const heading = scene.querySelector('.related-heading');
  const hint = scene.querySelector('.related-hint');
  const skip = scene.querySelector('.related-skip');
  let frame = 0, progress = 0, intent = 0, skipped = false, opening = false, touchY = null;
  let hintState = '';
  if (suggestions.length) {
    const exposure = new IntersectionObserver(entries => {
      if (!skipped && entries.some(entry => entry.isIntersecting)) {
        remember('suggested', suggestions.map(story => story.slug));
        exposure.disconnect();
      }
    }, {rootMargin: '0px 0px -25% 0px', threshold: 0});
    exposure.observe(scene.querySelector('.related-deck'));
  }
  const clamp = n => Math.max(0, Math.min(1, n));
  function update() {
    frame = 0;
    const rect = scene.getBoundingClientRect();
    const travel = Math.max(1, scene.offsetHeight - scene.querySelector('.related-sticky').offsetHeight);
    progress = reduced.matches ? 0 : clamp(-rect.top / travel);
    const focus = clamp(progress / .8);
    const eased = focus * focus * (3 - 2 * focus);
    cards.forEach(card => {
      const slot = Number(card.dataset.slot);
      card.style.transform = slot === 0
        ? `translateY(${-eased * 25}px) scale(${1 + eased * .12}) rotate(${-eased * 2}deg)`
        : `translate(${slot * eased * 160}px, ${eased * 60}px) rotate(${slot * eased * 10}deg)`;
      card.style.opacity = slot === 0 ? 1 : 1 - eased;
      card.inert = slot !== 0 && focus > .9;
    });
    heading.style.opacity = 1 - eased * .9;
    heading.style.transform = `translateY(${-eased * 30}px)`;
    scene.style.setProperty('--read-progress', clamp((progress - .65) / .35));
    const state = reduced.matches ? 'reduced' : progress > .8 ? 'ready' : 'browse';
    if (hintState !== state) {
      hintState = state;
      hint.textContent = state === 'reduced'
        ? (vi ? 'Chọn một câu chuyện để đọc tiếp.' : 'Choose a story to keep reading.')
        : state === 'ready'
          ? (vi ? 'Cuộn tiếp để mở bài viết này ↓' : 'Scroll on to open this story ↓')
          : (vi ? 'Cuộn tiếp để khám phá bài ở giữa.' : 'Keep scrolling. Your next story is waiting.');
    }
    if (progress < .7) { intent = 0; skipped = false; }
    // Navigation requires a further intentional scroll after the card is focused.
    // Initial hash jumps, restored scroll positions, and keyboard focus never open it.
    if (progress >= .98 && intent >= 100 && !skipped && !opening && !reduced.matches && rect.bottom > innerHeight * .8) {
      opening = true;
      scene.classList.add('is-opening');
      hint.textContent = vi ? 'Đang mở câu chuyện tiếp theo…' : 'Opening your next story…';
      window.location.assign(center.href);
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function scrollIntent(delta) {
    if (delta < 0) { intent = 0; return; }
    if (progress < .8 || skipped || opening || reduced.matches || document.hidden) return;
    const rect = scene.getBoundingClientRect();
    if (rect.top <= 0 && rect.bottom > innerHeight * .8) { intent += Math.min(delta, 120); schedule(); }
  }
  addEventListener('wheel', e => { if (!e.ctrlKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) scrollIntent(e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)); }, {passive:true});
  addEventListener('touchstart', e => { touchY = e.touches.length === 1 ? e.touches[0].clientY : null; }, {passive:true});
  addEventListener('touchmove', e => { if (touchY === null || e.touches.length !== 1) return; const y = e.touches[0].clientY; scrollIntent(touchY - y); touchY = y; }, {passive:true});
  addEventListener('touchend', () => { touchY = null; }, {passive:true});
  skip.addEventListener('click', () => { skipped = true; intent = 0; });
  // A back navigation should restore a readable scene, without redirecting again.
  addEventListener('pageshow', () => { opening = false; intent = 0; scene.classList.remove('is-opening'); schedule(); });
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  reduced.addEventListener('change', () => { intent = 0; schedule(); });
  schedule();
})();
