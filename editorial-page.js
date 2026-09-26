(() => {
  'use strict';
  const vi = document.documentElement.lang === 'vi';
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector('.mobile-menu'), toggle = document.querySelector('.menu-toggle');
  function closeMenu() { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', vi ? 'Mở menu' : 'Open menu'); menu.classList.remove('open'); menu.inert = true; }
  toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? (vi ? 'Đóng menu' : 'Close menu') : (vi ? 'Mở menu' : 'Open menu')); menu.classList.toggle('open', open); menu.inert = !open; });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => { if (!e.target.closest('.nav-shell')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });
  matchMedia('(max-width:760px)').addEventListener('change', closeMenu);
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .05 });
  document.querySelectorAll('.reveal, .lcard, .tcard, .ccard, .art-cta, .art-more').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  const progress = document.querySelector('.reading-progress');
  const article = document.querySelector('main');
  const objects = [...document.querySelectorAll('.brand-object')];
  const showcase = document.querySelector('.brand-showcase');
  let frame = 0;
  const clamp = n => Math.max(0, Math.min(1, n));
  function update() {
    frame = 0;
    if (progress) { const r = article.getBoundingClientRect(); progress.style.transform = `scaleX(${clamp(-r.top / Math.max(1,r.height - innerHeight))})`; }
    if (showcase) {
      const r = showcase.getBoundingClientRect();
      const p = reduced.matches ? 0 : clamp((innerHeight * .6 - r.top) / innerHeight);
      objects.forEach((el,i) => { const d = i-1; el.style.transform = `translateY(${Math.abs(d)*p*38}px) rotate(${d*p*6}deg)`; });
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll', schedule, {passive:true}); addEventListener('resize', schedule, {passive:true}); reduced.addEventListener('change', schedule);
  const year=document.querySelector('#year'); if(year)year.textContent=new Date().getFullYear();
  schedule();
})();
