const assert = require('node:assert/strict');
const { catalog, select } = require('../journal-recommendations.js');

assert.equal(catalog.length, 30);
assert.equal(select('hidden-gems-da-lat')[0].slug, 'dalat-3-days');
assert(select('visa-schengen-faq').slice(0, 2).every(story => story.tags.includes('place:schengen')));
assert(!select('app-du-lich-nhom').some(story => story.slug === 'kinh-nghiem-transit-qua-canh'));

for (const start of catalog) {
  const seen = new Set();
  let current = start.slug;
  for (let step = 0; step < catalog.length; step++) {
    seen.add(current);
    const next = select(current, [...seen]);
    assert(next.length <= 3);
    assert(next.every(story => !seen.has(story.slug)), `Repeated suggestion after ${current}`);
    assert.equal(new Set(next.map(story => story.slug)).size, next.length);
    if (!next.length) break;
    next.forEach(story => seen.add(story.slug));
    current = next[0].slug;
  }
}

assert.deepEqual(select('du-lich-phu-quoc-nhom', catalog.map(story => story.slug)), []);
assert.deepEqual(select('unknown'), []);
assert(catalog.every(story => story.en.title && story.vi.title && story.en.label && story.vi.label));
console.log('PASS: related topics, destinations, bilingual metadata, 30 reading chains without repeats, and exhausted suggestions.');
