/* Lenis is vendored locally at assets/vendor/lenis (MIT, version 1.3.23). */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scroller = null;

  function configure() {
    scroller?.destroy();
    scroller = null;
    if (reduced.matches || typeof window.Lenis !== 'function') return;
    scroller = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      anchors: false,
      stopInertiaOnNavigate: true,
      prevent: node => node.matches?.('[data-lenis-prevent], .mobile-menu, textarea, select'),
      virtualScroll: ({ event, deltaX, deltaY }) => !event.shiftKey && Math.abs(deltaY) >= Math.abs(deltaX)
    });
  }

  function scrollTo(target) {
    if (!target) return;
    if (!scroller) {
      target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
      return;
    }
    // Lenis reads scroll-padding and the target's scroll-margin itself.
    scroller.scrollTo(target);
  }

  window.OnePlanScroll = { to: scrollTo };
  configure();
  reduced.addEventListener('change', configure);
  // Run after page-specific links (feature selection and Journal filters).
  document.addEventListener('click', event => {
    if (!scroller || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    let id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (location.hash !== url.hash) history.pushState(null, '', url.hash);
    scrollTo(target);
  });
})();
