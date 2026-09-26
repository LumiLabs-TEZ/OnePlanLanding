(() => {
  'use strict';
  const vi = document.documentElement.lang === 'vi';
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const smooth = n => n * n * (3 - 2 * n);
  const range = (n, a, b) => clamp((n - a) / (b - a));
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: .06 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  function closeMenu() { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', vi ? 'Mở menu' : 'Open menu'); menu.classList.remove('open'); menu.inert = true; }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? (vi ? 'Đóng menu' : 'Close menu') : (vi ? 'Mở menu' : 'Open menu')); menu.classList.toggle('open', open); menu.inert = !open;
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => { if (!e.target.closest('.nav-shell')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });
  mobile.addEventListener('change', closeMenu);

  const filters = [...document.querySelectorAll('.story-filter')];
  const cards = [...document.querySelectorAll('.story-card')];
  const search = document.querySelector('#story-search');
  const clear = document.querySelector('.clear-search');
  const more = document.querySelector('.more-stories');
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  const texts = cards.map(card => normalize(card.textContent));
  let category = 'all', limit = 12, debounce;
  function readURL() {
    const params = new URLSearchParams(location.search);
    category = filters.some(b => b.dataset.category === params.get('category')) ? params.get('category') : 'all';
    search.value = params.get('q') || ''; limit = 12;
  }
  function writeURL(push = false) {
    const url = new URL(location.href);
    if (category === 'all') url.searchParams.delete('category'); else url.searchParams.set('category', category);
    if (search.value.trim()) url.searchParams.set('q', search.value.trim()); else url.searchParams.delete('q');
    history[push ? 'pushState' : 'replaceState'](null, '', url);
  }
  function render() {
    const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const matches = cards.filter((card, index) => (category === 'all' || card.dataset.category === category) && terms.every(term => texts[index].includes(term)));
    const shown = new Set(matches.slice(0, limit));
    cards.forEach(card => { card.hidden = !shown.has(card); });
    filters.forEach(button => { const active = button.dataset.category === category; button.classList.toggle('selected', active); button.setAttribute('aria-pressed', String(active)); });
    document.querySelector('#result-count').textContent = matches.length ? (vi ? `Hiển thị ${Math.min(limit, matches.length)} trên ${matches.length} bài viết` : `Showing ${Math.min(limit, matches.length)} of ${matches.length} ${matches.length === 1 ? 'story' : 'stories'}`) : (vi ? 'Không tìm thấy bài viết' : 'No stories found');
    document.querySelector('.no-stories').hidden = matches.length > 0;
    document.querySelector('.load-more-wrap').hidden = matches.length === 0;
    more.hidden = matches.length <= limit;
    clear.hidden = !search.value;
  }
  function changeCategory(value) { category = value; limit = 12; writeURL(true); render(); }
  filters.forEach(button => button.addEventListener('click', () => changeCategory(button.dataset.category)));
  document.querySelectorAll('[data-journal-category]').forEach(link => link.addEventListener('click', e => {
    e.preventDefault(); search.value = ''; changeCategory(link.dataset.journalCategory); window.OnePlanScroll.to(document.querySelector('#articles'));
  }));
  search.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(() => { limit = 12; writeURL(); render(); }, 120); });
  document.querySelector('.journal-search').addEventListener('submit', e => { e.preventDefault(); clearTimeout(debounce); limit = 12; writeURL(); render(); });
  clear.addEventListener('click', () => { search.value = ''; limit = 12; writeURL(); render(); search.focus(); });
  document.querySelector('.reset-library').addEventListener('click', () => { search.value = ''; changeCategory('all'); search.focus(); });
  more.addEventListener('click', () => { const next = cards.filter(card => card.hidden && (category === 'all' || card.dataset.category === category) && normalize(search.value.trim()).split(/\s+/).filter(Boolean).every(term => normalize(card.textContent).includes(term)))[0]; limit += 12; render(); next?.querySelector('a').focus({ preventScroll: true }); });
  window.addEventListener('popstate', () => { readURL(); render(); });
  readURL(); render();

  const hero = document.querySelector('.journal-hero');
  const intro = hero.querySelector('.hero-intro');
  const deck = hero.querySelector('.hero-deck');
  const postcards = [...hero.querySelectorAll('.postcard')];
  const sides = [...hero.querySelectorAll('.hero-side')];
  const controls = hero.querySelector('.hero-controls');
  const prev = hero.querySelector('.deck-prev');
  const next = hero.querySelector('.deck-next');
  const invitation = document.querySelector('.journal-invitation');
  let frame = 0, position = 0, target = 0, progress = 0, dragging = false, start = null;
  const step = () => postcards[0].offsetWidth + (mobile.matches ? 12 : 16);
  function requestScene() { if (!frame) frame = requestAnimationFrame(updateScene); }
  function move(direction) { target = clamp(target + direction * step(), -2 * step(), 2 * step()); requestScene(); }
  prev.addEventListener('click', () => move(1)); next.addEventListener('click', () => move(-1));
  deck.addEventListener('keydown', e => { if (progress > .15) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? 1 : -1); } });
  deck.addEventListener('pointerdown', e => { if (progress > .15 || e.button !== 0) return; dragging = false; start = { x: e.clientX, y: e.clientY, target, id: e.pointerId }; });
  deck.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragging && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { start = null; return; }
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { dragging = true; deck.setPointerCapture(e.pointerId); deck.classList.add('dragging'); target = clamp(start.target + dx, -2 * step(), 2 * step()); requestScene(); }
  });
  function release() { if (!start) return; if (deck.hasPointerCapture(start.id)) deck.releasePointerCapture(start.id); start = null; target = Math.round(target / step()) * step(); deck.classList.remove('dragging'); requestScene(); }
  deck.addEventListener('pointerup', release); deck.addEventListener('pointercancel', release);
  deck.addEventListener('click', e => { if (dragging) { e.preventDefault(); e.stopImmediatePropagation(); dragging = false; } }, true);
  function updateScene() {
    frame = 0;
    const height = innerHeight;
    const rect = hero.getBoundingClientRect();
    progress = reduced.matches ? 0 : smooth(range(clamp(-rect.top / Math.max(1, hero.offsetHeight - height)), .02, .85));
    position = reduced.matches ? target : position + (target - position) * .18;
    if (Math.abs(position - target) < .1) position = target;
    const fade = 1 - range(progress, 0, .35);
    intro.style.opacity = fade; intro.style.transform = `translateY(${-progress * 75}px)`; intro.inert = fade < .05;
    deck.style.transform = `translate(calc(-50% + ${position * (1 - progress)}px), ${-progress * height * (mobile.matches ? .01 : .13)}px)`;
    postcards.forEach(card => {
      const offset = Number(card.dataset.offset), center = offset === 0;
      card.style.transform = center ? `scale(${1 + progress * .17}) rotate(${-progress * 3}deg)` : `translate(${offset * progress * 160}px, ${Math.abs(offset) * progress * 70}px) rotate(${offset * progress * 10}deg)`;
      card.style.opacity = center ? 1 : 1 - range(progress, .05, .72); card.inert = !center && progress > .65;
    });
    const sideOpacity = range(progress, .48, .93);
    sides.forEach((side, i) => { side.style.opacity = sideOpacity; side.style.transform = `translateY(${(1 - sideOpacity) * 30}px)`; side.style.pointerEvents = sideOpacity > .9 ? 'auto' : 'none'; side.inert = sideOpacity < .9; });
    controls.style.opacity = 1 - range(progress, 0, .25); controls.inert = progress > .15;
    prev.disabled = target >= 2 * step() - 1; next.disabled = target <= -2 * step() + 1;
    const arrival = reduced.matches ? 1 : smooth(clamp((height - invitation.getBoundingClientRect().top) / (height * .8)));
    invitation.querySelectorAll('.invitation-photo').forEach((photo, i) => { const sign = i ? 1 : -1; photo.style.setProperty('--invite-x', `${sign * (1 - arrival) * 160}px`); photo.style.setProperty('--invite-y', `${(1 - arrival) * 100}px`); photo.style.setProperty('--invite-rotation', `${sign * (12 + (1 - arrival) * 15)}deg`); });
    if (position !== target) requestScene();
  }
  document.querySelectorAll('a[href="#top"]').forEach(link => link.addEventListener('click', () => { target = 0; requestScene(); }));
  window.addEventListener('scroll', requestScene, { passive: true });
  window.addEventListener('resize', () => { target = clamp(Math.round(target / step()), -2, 2) * step(); requestScene(); }, { passive: true });
  reduced.addEventListener('change', requestScene);
  document.querySelector('#year').textContent = new Date().getFullYear();
  requestScene();
})();
