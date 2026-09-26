(() => {
  'use strict';
  const vi = document.documentElement.lang === 'vi';
  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px)');
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const range = (n, start, end) => clamp((n - start) / (end - start));
  const smooth = n => n * n * (3 - 2 * n);

  // Appear effects run only once and never hide content without JavaScript.
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        reveals.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
  document.querySelectorAll('.reveal').forEach(element => reveals.observe(element));

  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  function closeMenu() {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', vi ? 'Mở menu' : 'Open menu');
    menu.classList.remove('open');
    menu.inert = true;
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? (vi ? 'Đóng menu' : 'Close menu') : (vi ? 'Mở menu' : 'Open menu'));
    menu.classList.toggle('open', open);
    menu.inert = !open;
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-shell')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });
  mobile.addEventListener('change', closeMenu);

  const featureButtons = [...document.querySelectorAll('.feature-trigger')];
  function selectFeature(key) {
    featureButtons.forEach(button => {
      const active = button.dataset.feature === key;
      button.setAttribute('aria-expanded', String(active));
      button.closest('.feature-item').classList.toggle('is-active', active);
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
    });
  }
  featureButtons.forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const active = button.getAttribute('aria-expanded') === 'true';
    panel.hidden = false;
    panel.inert = !active;
    panel.setAttribute('aria-hidden', String(!active));
    button.addEventListener('click', () => selectFeature(button.getAttribute('aria-expanded') === 'true' ? null : button.dataset.feature));
  });
  document.querySelectorAll('a[href^="#feature-"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      const button = target?.querySelector('.feature-trigger');
      if (!button) return;
      event.preventDefault();
      selectFeature(button.dataset.feature);
      history.pushState(null, '', link.getAttribute('href'));
      window.OnePlanScroll.to(document.querySelector('#features'));
    });
  });
  function syncFeatureHash() {
    if (!location.hash.startsWith('#feature-')) return;
    const button = document.getElementById(location.hash.slice(1))?.querySelector('.feature-trigger');
    if (button) selectFeature(button.dataset.feature);
  }
  syncFeatureHash();
  window.addEventListener('hashchange', syncFeatureHash);

  const hero = document.querySelector('.hero');
  const heroIntro = document.querySelector('.hero-intro');
  const deck = document.querySelector('.hero-deck');
  const heroCards = [...document.querySelectorAll('.hero-card')];
  const heroSides = [...document.querySelectorAll('.hero-side')];
  const centerCard = document.querySelector('.hero-center');
  const centerDevice = centerCard.querySelector('.device');
  const centerLabels = [centerCard.querySelector('.hero-card-label'), centerCard.querySelector('.card-foot')];
  const dots = [...document.querySelectorAll('.scene-dots span')];
  const story = document.querySelector('.travel-story');
  const storyImage = story.querySelector('img');
  const statementLines = [...document.querySelectorAll('.statement-line')];
  const journey = document.querySelector('.process');
  const journeySteps = [...journey.querySelectorAll('.step')];
  const pinnedJourney = window.matchMedia('(min-width: 1000px) and (min-height: 760px)');
  const downloadScene = document.querySelector('.download');
  const downloadPhotos = [...downloadScene.querySelectorAll('.download-photo')];
  const paymentVisual = document.querySelector('.payments-visual');
  let journeyStep = -1;
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const navSections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  let ticking = false;
  let lastNav = '';
  let deckTarget = 0;
  let deckPosition = 0;
  let dragStart = null;
  let dragged = false;
  let heroProgress = 0;
  const deckPrev = document.querySelector('.deck-prev');
  const deckNext = document.querySelector('.deck-next');
  const deckControls = document.querySelector('.hero-controls');
  const deckStep = () => heroCards[0].offsetWidth + (mobile.matches ? 12 : 14);
  function moveDeck(direction) {
    if (heroProgress > 0.15) return;
    const step = deckStep();
    deckTarget = clamp(Math.round(deckTarget / step) + direction, -2, 2) * step;
    requestScene();
  }
  deckPrev.addEventListener('click', () => moveDeck(1));
  deckNext.addEventListener('click', () => moveDeck(-1));
  deck.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveDeck(event.key === 'ArrowLeft' ? 1 : -1);
    }
  });
  deck.addEventListener('dragstart', event => event.preventDefault());
  deck.addEventListener('pointerdown', event => {
    if (heroProgress > 0.15 || event.button !== 0) return;
    dragged = false;
    dragStart = { x: event.clientX, y: event.clientY, position: deckTarget, pointer: event.pointerId };
  });
  deck.addEventListener('pointermove', event => {
    if (!dragStart) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    if (!dragged && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { dragStart = null; return; }
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      dragged = true;
      deck.classList.add('dragging');
      deck.setPointerCapture(event.pointerId);
      deckTarget = clamp(dragStart.position + dx, -2 * deckStep(), 2 * deckStep());
      requestScene();
    }
  });
  function finishDrag() {
    if (!dragStart) return;
    if (deck.hasPointerCapture(dragStart.pointer)) deck.releasePointerCapture(dragStart.pointer);
    deckTarget = Math.round(deckTarget / deckStep()) * deckStep();
    dragStart = null;
    deck.classList.remove('dragging');
    requestScene();
  }
  deck.addEventListener('pointerup', finishDrag);
  deck.addEventListener('pointercancel', finishDrag);
  deck.addEventListener('click', event => {
    if (dragged) { event.preventDefault(); event.stopImmediatePropagation(); dragged = false; }
  }, true);

  // All scenes share the scroll RAF; no permanent render loop or scroll interception.
  function updateEditorialScenes(viewportHeight) {
    const reduced = reduceMotion.matches;
    const lineRects = statementLines.map(line => line.getBoundingClientRect());
    const journeyRect = journey.getBoundingClientRect();
    const downloadRect = downloadScene.getBoundingClientRect();
    const paymentRect = paymentVisual.getBoundingClientRect();

    statementLines.forEach((line, index) => {
      const fill = reduced ? 1 : clamp((viewportHeight * 0.88 - lineRects[index].top) / (viewportHeight * 0.47));
      line.style.setProperty('--ink-fill', `${fill * 100}%`);
      line.style.setProperty('--ink-rise', `${(1 - fill) * (mobile.matches ? 6 : 13)}px`);
    });

    let route;
    if (reduced) route = 1;
    else if (pinnedJourney.matches) route = clamp((80 - journeyRect.top) / Math.max(1, journeyRect.height - viewportHeight + 80));
    else route = clamp((viewportHeight * 0.7 - journeyRect.top) / Math.max(1, journeyRect.height * 0.8));
    journey.style.setProperty('--journey-progress', route);
    journey.style.setProperty('--stamp-angle', `${-20 + route * 40}deg`);
    const step = Math.min(2, Math.floor(route * 3));
    if (step !== journeyStep) {
      journeySteps.forEach((element, index) => {
        element.classList.toggle('is-current', index === step);
        element.classList.toggle('is-complete', index < step);
      });
      journeyStep = step;
    }

    if (downloadRect.top < viewportHeight + 100 && downloadRect.bottom > -100 || reduced) {
      const arrival = reduced ? 1 : smooth(clamp((viewportHeight - downloadRect.top) / (viewportHeight * 0.85)));
      downloadPhotos.forEach((photo, index) => {
        const direction = index === 0 ? -1 : 1;
        photo.style.setProperty('--photo-x', `${direction * (1 - arrival) * (mobile.matches ? 75 : 190)}px`);
        photo.style.setProperty('--photo-y', `${(1 - arrival) * 105}px`);
        photo.style.setProperty('--photo-angle', `${direction * (12 + (1 - arrival) * 20)}deg`);
        photo.style.setProperty('--photo-scale', 0.76 + arrival * 0.24);
      });
      downloadScene.style.setProperty('--icon-rise', `${(1 - arrival) * 22}px`);
      downloadScene.style.setProperty('--icon-angle', `${(1 - arrival) * -18}deg`);
      downloadScene.style.setProperty('--icon-scale', 0.8 + arrival * 0.2);
    }
    const noteArrival = reduced ? 1 : smooth(clamp((viewportHeight * 0.85 - paymentRect.top) / (viewportHeight * 0.55)));
    paymentVisual.style.setProperty('--note-rise', `${(1 - noteArrival) * 70}px`);
    paymentVisual.style.setProperty('--note-opacity', 0.2 + noteArrival * 0.8);
  }

  function updateScene() {
    ticking = false;
    const viewportHeight = window.innerHeight;
    const heroRect = hero.getBoundingClientRect();
    const raw = clamp(-heroRect.top / Math.max(1, hero.offsetHeight - viewportHeight));
    const progress = reduceMotion.matches ? 0 : smooth(range(raw, 0.03, 0.83));
    heroProgress = progress;
    deckPosition = reduceMotion.matches ? deckTarget : deckPosition + (deckTarget - deckPosition) * 0.18;
    if (Math.abs(deckPosition - deckTarget) < 0.1) deckPosition = deckTarget;
    deckPrev.disabled = deckTarget >= 2 * deckStep() - 1;
    deckNext.disabled = deckTarget <= -2 * deckStep() + 1;
    deckControls.style.opacity = 1 - range(progress, 0, 0.25);
    deckControls.inert = progress > 0.15;
    const introOpacity = 1 - range(progress, 0, 0.35);
    const sideOpacity = range(progress, 0.5, 0.94);
    heroIntro.style.opacity = introOpacity;
    heroIntro.style.transform = `translateY(${-70 * progress}px)`;
    deck.style.transform = `translate(calc(-50% + ${deckPosition * (1 - progress)}px), ${-viewportHeight * (mobile.matches ? 0.018 : 0.15) * progress}px)`;
    heroCards.forEach(card => {
      const offset = Number(card.dataset.offset);
      if (!offset) return;
      const opacity = 1 - range(progress, 0.05, 0.8);
      card.style.opacity = opacity;
      card.style.transform = `translate(${offset * progress * (mobile.matches ? 75 : 140)}px, ${Math.abs(offset) * 36 * progress}px) rotate(${offset * progress * 5}deg)`;
      card.inert = opacity < 0.05;
    });
    centerCard.style.backgroundColor = `rgba(237,245,253,${1 - progress})`;
    centerCard.style.overflow = progress > 0.01 ? 'visible' : 'hidden';
    centerDevice.style.transform = `scale(${1 + progress * (mobile.matches ? 0.15 : 0.35)})`;
    centerLabels.forEach(label => label.style.opacity = 1 - range(progress, 0.1, 0.6));
    heroSides.forEach(side => {
      side.style.opacity = sideOpacity;
      side.style.transform = `translateY(${25 * (1 - sideOpacity)}px)`;
      side.style.pointerEvents = sideOpacity > 0.9 ? 'auto' : 'none';
      side.inert = sideOpacity < 0.9;
    });
    dots.forEach((dot, index) => dot.classList.toggle('current', index === Math.min(2, Math.floor(raw * 3))));
    const storyRect = story.getBoundingClientRect();
    if (!reduceMotion.matches && storyRect.top < viewportHeight && storyRect.bottom > 0) {
      storyImage.style.transform = `translateY(${(viewportHeight / 2 - storyRect.top - storyRect.height / 2) * 0.08}px)`;
    }
    let current = '#home';
    navSections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= viewportHeight * 0.4) current = navLinks[index].getAttribute('href');
    });
    if (lastNav !== current) {
      navLinks.forEach(link => {
        const active = link.getAttribute('href') === current;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      lastNav = current;
    }
    updateEditorialScenes(viewportHeight);
    if (Math.abs(deckPosition - deckTarget) > 0.1) requestScene();
  }
  function requestScene() {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScene); }
  }
  window.addEventListener('scroll', requestScene, { passive: true });
  let previousStep = deckStep();
  window.addEventListener('resize', () => {
    const nextStep = deckStep();
    deckTarget = clamp(Math.round(deckTarget / previousStep), -2, 2) * nextStep;
    previousStep = nextStep;
    requestScene();
  }, { passive: true });
  document.querySelectorAll('a[href="#home"]').forEach(link => link.addEventListener('click', () => {
    deckTarget = 0;
    requestScene();
  }));
  reduceMotion.addEventListener('change', requestScene);
  updateScene();
  document.getElementById('year').textContent = new Date().getFullYear();
})();
