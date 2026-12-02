(function (AWP) {
    'use strict';

    const SUPPORTED = ['tr', 'en'];
    const DATE_LOCALES = { tr: 'tr-TR', en: 'en-US' };
    let current = 'en';

    function detectLanguage(saved, navLang) {
        if (SUPPORTED.indexOf(saved) !== -1) return saved;
        return String(navLang || '').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';
    }

    function setLanguage(lang) {
        current = SUPPORTED.indexOf(lang) !== -1 ? lang : 'en';
    }

    function getLanguage() {
        return current;
    }

    function lookup(lang, key) {
        const dict = AWP.locales && AWP.locales[lang];
        return dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : undefined;
    }

    function t(key, params) {
        let text = lookup(current, key);
        if (text === undefined) text = lookup('en', key);
        if (text === undefined) return key;
        if (!params) return text;
        return String(text).replace(/\{(\w+)\}/g, function (match, name) {
            return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match;
        });
    }

    function dateLocale() {
        return DATE_LOCALES[current];
    }

    // doc is optional and exists so tests can pass a stub; the page uses window.document.
    function applyStatic(root, doc) {
        const d = doc || (typeof document !== 'undefined' ? document : null);
        if (d && d.documentElement) d.documentElement.lang = current;
        if (!root) return;
        const targets = [
            ['[data-i18n]', 'data-i18n', 'textContent'],
            ['[data-i18n-placeholder]', 'data-i18n-placeholder', 'placeholder'],
            ['[data-i18n-title]', 'data-i18n-title', 'title']
        ];
        targets.forEach(function (target) {
            root.querySelectorAll(target[0]).forEach(function (el) {
                el[target[2]] = t(el.getAttribute(target[1]));
            });
        });
    }

    AWP.i18n = {
        SUPPORTED: SUPPORTED,
        detectLanguage: detectLanguage,
        setLanguage: setLanguage,
        getLanguage: getLanguage,
        t: t,
        dateLocale: dateLocale,
        applyStatic: applyStatic
    };
})(window.AWP = window.AWP || {});
