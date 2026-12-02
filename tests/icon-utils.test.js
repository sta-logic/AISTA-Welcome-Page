'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load');

const win = loadScripts(['js/core.js', 'js/data/icons.js', 'js/icon-utils.js']);
const AWP = win.AWP;
const x = AWP.icons.extractIconClass;

test('plain', () => assert.equal(x('fa-solid fa-headphones'), 'fa-solid fa-headphones'));
test('html double', () => assert.equal(x('<i class="fa-solid fa-headphones"></i>'), 'fa-solid fa-headphones'));
test('html single + extra', () => assert.equal(x("<i class='fa-brands fa-xing fa-2x'></i>"), 'fa-brands fa-xing fa-2x'));
test('class attribute lookalikes are ignored', () => {
    assert.equal(x('<i data-class="x" class="fa-solid fa-star"></i>'), 'fa-solid fa-star');
    assert.equal(x("<i ng-class='y' class='fa-solid fa-star'></i>"), 'fa-solid fa-star');
    assert.equal(x('<i class="fa-solid fa-star" aria-hidden="true"></i>'), 'fa-solid fa-star');
});
test('short style tokens', () => assert.equal(x('fas fa-trash'), 'fas fa-trash'));
test('foreign tokens dropped', () => assert.equal(x('<i class="my-x fa-solid fa-trash big"></i>'), 'fa-solid fa-trash'));
test('garbage', () => {
    assert.equal(x('<script>alert(1)</script>'), '');
    assert.equal(x(''), '');
    assert.equal(x('fa-solid'), '');
    assert.equal(x('fa-trash'), '');
    assert.equal(x('fa-solid fa-2x'), '');
    assert.equal(x(null), '');
});

test('search tr keyword', () => assert.ok(AWP.icons.searchIcons('çöp').includes('fa-solid fa-trash')));
test('search tr uppercase dotless i', () => assert.ok(AWP.icons.searchIcons('GITHUB').includes('fa-brands fa-github')));
test('search full list', () => assert.ok(AWP.icons.searchIcons('xing').includes('fa-brands fa-xing')));
test('search full list prefers solid', () => {
    const r = AWP.icons.searchIcons('envelope-open');
    assert.ok(r.includes('fa-solid fa-envelope-open'));
    assert.ok(!r.includes('fa-regular fa-envelope-open'));
});
test('search English term from metadata', () => assert.ok(AWP.icons.searchIcons('octocat').includes('fa-brands fa-github')));
test('search is deduplicated and limited', () => {
    const r = AWP.icons.searchIcons('a', 30);
    assert.equal(r.length, 30);
    assert.equal(new Set(r).size, r.length);
});
test('curated hits come first', () => assert.equal(AWP.icons.searchIcons('trash')[0], 'fa-solid fa-trash'));
test('no match', () => assert.equal(AWP.icons.searchIcons('qqqzzzxx').length, 0));
test('empty returns curated', () => {
    assert.equal(AWP.icons.searchIcons('').length, AWP.iconData.curated.length);
    assert.equal(AWP.icons.searchIcons('   ').length, AWP.iconData.curated.length);
});

test('curated list shape', () => {
    const { curated } = AWP.iconData;
    assert.ok(curated.length >= 150 && curated.length <= 200, 'count ' + curated.length);
    const cats = new Set(['general', 'work', 'media', 'dev', 'communication', 'brands']);
    for (const e of curated) {
        assert.ok(cats.has(e.cat), e.c + ' category ' + e.cat);
        assert.equal(e.k, e.k.toLocaleLowerCase('tr'), e.c + ' keywords lowercase');
    }
    assert.equal(new Set(curated.map(e => e.c)).size, curated.length);
    for (const cat of cats) assert.ok(curated.some(e => e.cat === cat), 'category used: ' + cat);
});

test('every curated class exists in all', () => {
    const code = { 'fa-solid': 's', 'fa-regular': 'r', 'fa-brands': 'b' };
    const byName = new Map(AWP.iconData.all.map(row => [row[0], row[1]]));
    for (const e of AWP.iconData.curated) {
        const m = /^(fa-solid|fa-regular|fa-brands) fa-([a-z0-9-]+)$/.exec(e.c);
        assert.ok(m, 'class format: ' + e.c);
        assert.ok((byName.get(m[2]) || '').includes(code[m[1]]), 'missing in Font Awesome Free 6.4.0: ' + e.c);
    }
});

test('category names exist in both locales', () => {
    const l = loadScripts(['js/locales/tr.js', 'js/locales/en.js']).AWP.locales;
    for (const cat of ['general', 'work', 'media', 'dev', 'communication', 'brands']) {
        assert.ok(l.tr['icons.cat.' + cat], 'tr ' + cat);
        assert.ok(l.en['icons.cat.' + cat], 'en ' + cat);
    }
});
