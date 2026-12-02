(function (AWP) {
    'use strict';

    // Every navigation the dashboard performs goes through here, so the
    // "Yeni sekmede aç" setting applies uniformly to shortcuts, menu links and
    // search rather than being decided at each call site.
    // preferNewTab is the item's own choice. Anything other than a boolean
    // (an item saved before this setting existed) falls back to the global one.
    function openTarget(url, preferNewTab) {
        const target = AWP.safe.safeUrl(url);
        if (target === '#') return;
        const newTab = typeof preferNewTab === 'boolean' ? preferNewTab : AWP.state.appConfigs.openInNewTab;
        if (newTab) {
            window.open(target, '_blank', 'noopener,noreferrer');
        } else {
            window.location.href = target;
        }
    }

    function performSearch() {
        const query = document.getElementById('search-input').value;
        if (query.trim() !== '') {
            if (query.includes('.') && !query.includes(' ')) {
                openTarget(query.startsWith('http') ? query : 'https://' + query);
            } else {
                openTarget(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
            }
            document.getElementById('search-input').value = '';
        }
    }

    AWP.nav = { openTarget, performSearch };
})(window.AWP = window.AWP || {});
