'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createFakeLocalStorage } = require('./helpers/load');

function setup(seed) {
    const ls = createFakeLocalStorage(seed);
    const storage = loadScripts(['js/storage.js'], { localStorage: ls }).AWP.storage;
    return { ls, storage };
}

const json = x => JSON.parse(JSON.stringify(x));

test('migrates only app keys when signature valid', () => {
    const { ls, storage } = setup({
        appConfigs: JSON.stringify({ bgImage: 'assets/images/white-bg3.jpg' }),
        topIcons: '[]', tasks: '[]', a9: 'x', editorContent: 'y'
    });
    assert.equal(storage.migrateLegacy(), 'migrated');
    assert.ok(ls.getItem('awp.topIcons'));
    assert.equal(ls.getItem('awp.a9'), null);
    assert.equal(ls.getItem('awp.editorContent'), null);
    assert.equal(JSON.parse(ls.getItem('awp.appConfigs')).bgImage, 'assets/images/background.jpg');
    assert.ok(ls.getItem('topIcons'));
});

test('no migration without signature', () => {
    const { ls, storage } = setup({ tasks: '[]', theme: 'light' });
    assert.equal(storage.migrateLegacy(), 'skipped');
    assert.equal(ls.getItem('awp.tasks'), null);
});

test('no migration when signature types are wrong', () => {
    const { ls, storage } = setup({ appConfigs: '[]', topIcons: '{}' });
    assert.equal(storage.migrateLegacy(), 'skipped');
    assert.equal(ls.getItem('awp.topIcons'), null);
});

test('no migration when awp keys exist', () => {
    const { ls, storage } = setup({ 'awp.theme': 'dark', appConfigs: '{}', topIcons: '[]', theme: 'light' });
    assert.equal(storage.migrateLegacy(), 'skipped');
    assert.equal(ls.getItem('awp.topIcons'), null);
    assert.equal(ls.getItem('awp.theme'), 'dark');
});

test('buildExport has only app keys', () => {
    const { storage } = setup({ 'awp.appConfigs': '{}', 'awp.topIcons': '[]', 'awp.preImport': '{}', 'awp.other': '1', a9: 'x' });
    const out = storage.buildExport();
    assert.equal(out.app, 'aista-welcome-page');
    assert.equal(out.version, 1);
    assert.deepEqual(Object.keys(out.data).sort(), ['appConfigs', 'topIcons']);
});

test('normalizeImport legacy flat file', () => {
    const { storage } = setup();
    const r = storage.normalizeImport({
        topIcons: '[]', a9: 'x', tasks: '{bad', theme: 'blue',
        appConfigs: JSON.stringify({ bgImage: 'assets/images/white-bg3.jpg' })
    });
    assert.deepEqual(json(r.accepted).sort(), ['appConfigs', 'topIcons']);
    assert.deepEqual(json(r.rejected).sort(), ['tasks', 'theme']);
    assert.equal(JSON.parse(r.entries.appConfigs).bgImage, 'assets/images/background.jpg');
});

test('normalizeImport new format', () => {
    const { storage } = setup();
    const r = storage.normalizeImport({ app: 'aista-welcome-page', version: 1, data: { theme: 'dark', a9: 'x' } });
    assert.deepEqual(json(r.accepted), ['theme']);
});

test('normalizeImport rejects non-object input', () => {
    const { storage } = setup();
    const r = storage.normalizeImport(null);
    assert.equal(r.accepted.length, 0);
});

test('normalizeImport drops bad image', () => {
    const { storage } = setup();
    const icons = [
        { id: 'a', image: 'data:image/svg+xml;base64,AA' },
        { id: 'b', image: 'data:image/png;base64,' + 'A'.repeat(100001) },
        { id: 'c', image: 'data:image/png;base64,AAAA' }
    ];
    const r = storage.normalizeImport({ topIcons: JSON.stringify(icons) });
    const out = JSON.parse(r.entries.topIcons);
    assert.equal(out[0].image, undefined);
    assert.equal(out[1].image, undefined);
    assert.equal(out[2].image, 'data:image/png;base64,AAAA');
});

test('normalizeImport keeps seed items that carry textKey and no text', () => {
    const { storage } = setup();
    const tasks = [{ id: 'tsk1', textKey: 'seed.task1', completed: false }];
    const notes = [{ id: 'mb1', textKey: 'seed.note1' }];
    const r = storage.normalizeImport({ tasks: JSON.stringify(tasks), moodboardz: JSON.stringify(notes) });
    assert.deepEqual(json(r.accepted).sort(), ['moodboardz', 'tasks']);
    assert.deepEqual(JSON.parse(r.entries.tasks), tasks);
    assert.deepEqual(JSON.parse(r.entries.moodboardz), notes);
});

test('normalizeImport keeps only plain objects in lists and in the menu', () => {
    const { storage } = setup();
    const junk = [null, 1, 'x', [], true];
    const r = storage.normalizeImport({
        topIcons: JSON.stringify(junk.concat({ id: 'a', image: 'data:image/png;base64,AA' })),
        tasks: JSON.stringify(junk.concat({ id: 't', text: 'ok' })),
        moodboardz: JSON.stringify(junk.concat({ id: 'm', text: 'ok' })),
        appConfigs: JSON.stringify({ menu: junk.concat({ label: 'A', sub: junk.concat({ label: 'x', url: 'https://a.test' }) }, { label: 'B' }) })
    });
    assert.deepEqual(json(r.accepted).sort(), ['appConfigs', 'moodboardz', 'tasks', 'topIcons']);
    assert.deepEqual(JSON.parse(r.entries.topIcons), [{ id: 'a', image: 'data:image/png;base64,AA' }]);
    assert.deepEqual(JSON.parse(r.entries.tasks), [{ id: 't', text: 'ok' }]);
    assert.deepEqual(JSON.parse(r.entries.moodboardz), [{ id: 'm', text: 'ok' }]);
    assert.deepEqual(JSON.parse(r.entries.appConfigs).menu, [{ label: 'A', sub: [{ label: 'x', url: 'https://a.test' }] }, { label: 'B' }]);
});

test('write returns false on quota', () => {
    const ls = createFakeLocalStorage();
    ls.setItem = () => { throw new Error('QuotaExceededError'); };
    const storage = loadScripts(['js/storage.js'], { localStorage: ls }).AWP.storage;
    assert.equal(storage.write('tasks', []), false);
});

test('read and write use the prefix; theme is a raw string', () => {
    const { ls, storage } = setup();
    assert.equal(storage.write('tasks', [1]), true);
    assert.equal(ls.getItem('awp.tasks'), '[1]');
    assert.equal(storage.write('theme', 'dark'), true);
    assert.equal(ls.getItem('awp.theme'), 'dark');
    assert.deepEqual(json(storage.read('tasks', [])), [1]);
    assert.equal(storage.read('theme', 'x'), 'dark');
    assert.deepEqual(json(storage.read('nope', [7])), [7]);
});

test('read falls back on corrupt or wrong-type data', () => {
    const { storage } = setup({ 'awp.tasks': '{bad', 'awp.appConfigs': '[]' });
    assert.deepEqual(json(storage.read('tasks', [])), []);
    assert.deepEqual(json(storage.read('appConfigs', {})), {});
});

test('applyImport snapshots first', () => {
    const { ls, storage } = setup({ 'awp.tasks': '[1]' });
    assert.equal(storage.applyImport({ tasks: '[2]' }), true);
    const snap = JSON.parse(ls.getItem('awp.preImport'));
    assert.equal(JSON.parse(snap['awp.tasks'])[0], 1);
    assert.equal(snap['awp.preImport'], undefined);
    assert.equal(ls.getItem('awp.tasks'), '[2]');
});

test('applyImport returns false when a write fails', () => {
    const ls = createFakeLocalStorage();
    ls.setItem = () => { throw new Error('QuotaExceededError'); };
    const storage = loadScripts(['js/storage.js'], { localStorage: ls }).AWP.storage;
    assert.equal(storage.applyImport({ tasks: '[2]' }), false);
});

test('failed migration rolls back and keeps legacy keys', () => {
    const ls = createFakeLocalStorage({
        appConfigs: '{}', topIcons: '[]', tasks: '[]', moodboardz: '[]', theme: 'dark'
    });
    const realSet = ls.setItem;
    let n = 0;
    ls.setItem = (k, v) => { if (++n > 2) throw new Error('QuotaExceededError'); realSet(k, v); };
    const storage = loadScripts(['js/storage.js'], { localStorage: ls }).AWP.storage;
    assert.equal(storage.migrateLegacy(), 'failed');
    for (let i = 0; i < ls.length; i++) assert.ok(!ls.key(i).startsWith('awp.'), ls.key(i));
    ['appConfigs', 'topIcons', 'tasks', 'moodboardz', 'theme'].forEach(k => assert.ok(ls.getItem(k) !== null, k));
    ls.setItem = realSet;
    assert.equal(storage.migrateLegacy(), 'migrated');
});

// Throws only for one key while `broken` is on, so rollback and flag writes still work.
function brokenOn(seed, badKey) {
    const ls = createFakeLocalStorage(seed);
    const realSet = ls.setItem;
    const ctl = { broken: true };
    ls.setItem = (k, v) => { if (ctl.broken && k === badKey) throw new Error('QuotaExceededError'); realSet(k, v); };
    const storage = loadScripts(['js/storage.js'], { localStorage: ls }).AWP.storage;
    return { ls, storage, ctl };
}

const LEGACY = { appConfigs: '{}', topIcons: '[{"id":"x"}]', tasks: '[1]', theme: 'light' };

test('failed migration sets the pending flag and is retried after the page wrote awp keys', () => {
    const { ls, storage, ctl } = brokenOn(LEGACY, 'awp.appConfigs');
    assert.equal(storage.migrateLegacy(), 'failed');
    assert.equal(ls.getItem('awp.migrationPending'), '1');
    for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        assert.ok(!k.startsWith('awp.') || k === 'awp.migrationPending', k);
    }
    // What main.js does on the same load, before any retry.
    assert.equal(storage.write('theme', 'dark'), true);
    ctl.broken = false;
    assert.equal(storage.migrateLegacy(), 'migrated');
    assert.equal(ls.getItem('awp.topIcons'), LEGACY.topIcons);
    assert.equal(ls.getItem('awp.theme'), 'light');
    assert.equal(ls.getItem('awp.migrationPending'), null);
    // Done for good: a later load leaves the data alone.
    assert.equal(storage.migrateLegacy(), 'skipped');
});

test('a retry that fails again restores previous awp values and keeps the flag', () => {
    const { ls, storage } = brokenOn(Object.assign({
        'awp.migrationPending': '1', 'awp.topIcons': '[9]', 'awp.theme': 'dark'
    }, LEGACY), 'awp.appConfigs');
    assert.equal(storage.migrateLegacy(), 'failed');
    assert.equal(ls.getItem('awp.topIcons'), '[9]');
    assert.equal(ls.getItem('awp.tasks'), null);
    assert.equal(ls.getItem('awp.appConfigs'), null);
    assert.equal(ls.getItem('awp.theme'), 'dark');
    assert.equal(ls.getItem('awp.migrationPending'), '1');
});

test('pending flag without legacy data is cleared and skipped', () => {
    const { ls, storage } = setup({ 'awp.migrationPending': '1', 'awp.theme': 'dark' });
    assert.equal(storage.migrateLegacy(), 'skipped');
    assert.equal(ls.getItem('awp.migrationPending'), null);
    assert.equal(ls.getItem('awp.theme'), 'dark');
});

test('the pending flag alone does not count as already migrated', () => {
    const { ls, storage } = setup(Object.assign({ 'awp.migrationPending': '1' }, LEGACY));
    assert.equal(storage.migrateLegacy(), 'migrated');
    assert.equal(ls.getItem('awp.tasks'), '[1]');
    assert.equal(ls.getItem('awp.migrationPending'), null);
});

test('the pending flag is never exported, imported or snapshotted, and an import clears it', () => {
    const { ls, storage } = setup({ 'awp.migrationPending': '1', 'awp.tasks': '[1]' });
    assert.deepEqual(Object.keys(storage.buildExport().data), ['tasks']);
    const r = storage.normalizeImport({ migrationPending: '1', tasks: '[2]' });
    assert.deepEqual(json(r.accepted), ['tasks']);
    assert.equal(storage.applyImport(r.entries), true);
    assert.deepEqual(Object.keys(JSON.parse(ls.getItem('awp.preImport'))), ['awp.tasks']);
    assert.equal(ls.getItem('awp.migrationPending'), null);
});

test('failed import restores previous values', () => {
    const ls = createFakeLocalStorage({ 'awp.tasks': '[1]', 'awp.topIcons': '[9]' });
    const realSet = ls.setItem;
    ls.setItem = (k, v) => { if (k === 'awp.topIcons' && v === '[2]') throw new Error('QuotaExceededError'); realSet(k, v); };
    const storage = loadScripts(['js/storage.js'], { localStorage: ls }).AWP.storage;
    assert.equal(storage.applyImport({ tasks: '[2]', topIcons: '[2]', moodboardz: '[3]' }), false);
    assert.equal(ls.getItem('awp.tasks'), '[1]');
    assert.equal(ls.getItem('awp.topIcons'), '[9]');
    assert.equal(ls.getItem('awp.moodboardz'), null);
});

// Real-data checks against Sta's own backup. local-backups/ is gitignored.
const BACKUP = path.join(__dirname, '..', 'local-backups', 'SCREEN-BACKUP.json');
const hasBackup = fs.existsSync(BACKUP);
const SKIP_MSG = 'local-backups/SCREEN-BACKUP.json not present (gitignored); skipped';

test('real backup: legacy migration keeps only app keys', t => {
    if (!hasBackup) return t.skip(SKIP_MSG);
    const backup = JSON.parse(fs.readFileSync(BACKUP, 'utf8'));
    const { ls, storage } = setup(backup);
    assert.equal(storage.migrateLegacy(), 'migrated');
    assert.equal(ls.getItem('awp.topIcons'), backup.topIcons);
    ['a9', 'editorContent', 'a9c', 'a9n', 'aista_active_engine', 'vertexChatScale', 'editorPlainText'].forEach(k => {
        assert.equal(ls.getItem('awp.' + k), null, k);
    });
    assert.equal(JSON.parse(ls.getItem('awp.appConfigs')).bgImage, 'assets/images/background.jpg');
});

test('real backup: normalizeImport accepts only app keys', t => {
    if (!hasBackup) return t.skip(SKIP_MSG);
    const backup = JSON.parse(fs.readFileSync(BACKUP, 'utf8'));
    const { storage } = setup();
    const r = storage.normalizeImport(backup);
    assert.ok(r.accepted.length > 0);
    r.accepted.forEach(k => assert.ok(storage.APP_KEYS.includes(k), k));
    Object.keys(r.entries).forEach(k => assert.ok(storage.APP_KEYS.includes(k), k));
});
