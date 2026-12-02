'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createFakeLocalStorage } = require('./helpers/load');

const html = fs.readFileSync(path.join(__dirname, '..', 'welcomepage.html'), 'utf8');
const SCRIPTS = Array.from(html.matchAll(/<script src="([^"]+)"><\/script>/g), m => m[1]);

const win = loadScripts(SCRIPTS, { document: { addEventListener() {} }, localStorage: createFakeLocalStorage() });
const AWP = win.AWP;
const D = AWP.defaults;
const ICON_LISTS = ['topIcons', 'footerIcons', 'aiWidgets'];
const URL_LISTS = ['topIcons', 'footerIcons', 'middleWidgets', 'aiWidgets', 'engineWidgets', 'hubWidget'];

test('default list sizes and key names', () => {
    assert.equal(
        JSON.stringify([D.topIcons, D.footerIcons, D.middleWidgets, D.aiWidgets, D.engineWidgets, D.hubWidget, D.tasks, D.moodboardz].map(l => l.length)),
        JSON.stringify([13, 12, 3, 3, 2, 1, 1, 1])
    );
    const names = list => JSON.stringify(list.map(i => i.name));
    assert.equal(names(D.topIcons), JSON.stringify( ['Google', 'Gmail', 'YouTube', 'Maps', 'Drive', 'GitHub', 'Wikipedia', 'Reddit', 'LinkedIn', 'X', 'Instagram', 'Spotify', 'Figma']));
    assert.equal(names(D.footerIcons), JSON.stringify( ['WhatsApp', 'Telegram', 'Discord', 'Slack', 'Amazon', 'Dropbox', 'Trello', 'Stack Overflow', 'CodePen', 'Medium', 'Pinterest', 'Twitch']));
    assert.equal(D.hubWidget[0].name, 'AISTA WELCOME');
    assert.equal(D.hubWidget[0].subtitle, 'YOUR START PAGE');
    assert.equal(JSON.stringify(D.appConfigs.menu.map(g => g.label)), JSON.stringify(['AI', 'DEV', 'TOOLS']));
});

test('every default icon class is a valid Font Awesome Free 6.4.0 class', () => {
    const code = { 'fa-solid': 's', 'fa-regular': 'r', 'fa-brands': 'b' };
    const byName = new Map(AWP.iconData.all.map(row => [row[0], row[1]]));
    for (const key of ICON_LISTS) {
        for (const e of D[key]) {
            const m = /^(fa-solid|fa-regular|fa-brands) fa-([a-z0-9-]+)$/.exec(e.icon);
            assert.ok(m, 'class format: ' + e.icon);
            assert.ok((byName.get(m[2]) || '').includes(code[m[1]]), 'missing in Font Awesome Free 6.4.0: ' + e.icon);
        }
    }
});

test('default colours are #RRGGBB and ids are unique per list', () => {
    for (const key of URL_LISTS) {
        const ids = D[key].map(i => i.id);
        assert.equal(new Set(ids).size, ids.length, key);
        for (const e of D[key]) assert.match(e.color, /^#[0-9A-Fa-f]{6}$/, key + ' ' + e.id);
    }
    for (const e of D.footerIcons) assert.equal(e.color, '#00FF7F');
});

test('no default URL is "#" or non-https', () => {
    const urls = [];
    for (const key of URL_LISTS) for (const e of D[key]) urls.push(e.url);
    for (const g of D.appConfigs.menu) for (const s of g.sub) urls.push(s.url);
    assert.ok(urls.length >= 13 + 12 + 3 + 3 + 2 + 1 + 9);
    for (const u of urls) {
        assert.ok(u !== '#' && u.startsWith('https://'), 'bad url: ' + u);
        assert.doesNotThrow(() => new URL(u));
    }
});

test('seed task and note are language-independent locale keys', () => {
    assert.equal(JSON.stringify(D.tasks), JSON.stringify([{ id: 'tsk1', textKey: 'seed.task1', completed: false }]));
    assert.equal(JSON.stringify(D.moodboardz), JSON.stringify([{ id: 'mb1', textKey: 'seed.note1' }]));
});

test('empty storage boots to exactly the defaults', () => {
    const w = loadScripts(SCRIPTS, { document: { addEventListener() {} }, localStorage: createFakeLocalStorage() });
    w.AWP.collections.load();
    const s = w.AWP.state;
    for (const key of ['topIcons', 'footerIcons', 'middleWidgets', 'aiWidgets', 'engineWidgets', 'hubWidget', 'tasks', 'moodboardz', 'appConfigs']) {
        assert.deepEqual(JSON.parse(JSON.stringify(s[key])), JSON.parse(JSON.stringify(w.AWP.defaults[key])), key);
    }
    assert.equal(s.appConfigs.bgMode, 'image');
    assert.equal(s.appConfigs.bgImage, 'assets/images/background.jpg');
    assert.equal(s.appConfigs.logoPath, 'assets/images/stalogic.svg');
});
