(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const headings = [...document.querySelectorAll('[data-word-reveal]')];
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('words-visible'); observer.unobserve(entry.target); }
  }), { threshold: .18, rootMargin: '0px 0px -24px 0px' });
  headings.forEach(heading => {
    const clone = heading.cloneNode(true);
    clone.querySelectorAll('br').forEach(br => br.replaceWith(' '));
    heading.setAttribute('aria-label', clone.textContent.replace(/\s+/g, ' ').trim());
    let index = 0;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) { fragment.append(document.createTextNode(word)); return; }
        const mask = document.createElement('span'), ink = document.createElement('span');
        mask.className = 'word-mask'; mask.setAttribute('aria-hidden', 'true'); ink.className = 'word-ink'; ink.textContent = word;
        ink.style.setProperty('--word-delay', `${Math.min(index++ * 45, 450)}ms`);
        mask.append(ink); fragment.append(mask);
      });
      node.replaceWith(fragment);
    });
    heading.classList.add('words-ready'); observer.observe(heading);
  });
  reduced.addEventListener('change', () => { if (reduced.matches) headings.forEach(h => h.classList.add('words-visible')); });
})();
