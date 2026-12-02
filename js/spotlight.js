(function (AWP) {
    'use strict';

    // The previous version ran querySelectorAll('.glass-panel') and called
    // getBoundingClientRect() on every match for every mousemove event, forcing a
    // full layout ~60 times a second against a dozen panels. Only panels under the
    // cursor can actually show the highlight (it is painted by :hover), so walk up
    // from the event target instead, and coalesce onto one animation frame.
    let spotlightEvent = null;

    function paintSpotlight() {
        const event = spotlightEvent;
        spotlightEvent = null;
        if (!event) return;
        // A mousemove can be retargeted at the document itself, which has no
        // closest(); bail rather than throw on every frame.
        const origin = event.target;
        if (!origin || typeof origin.closest !== 'function') return;
        // Ancestors are included: a panel nested inside another is hovered too.
        for (let panel = origin.closest('.glass-panel'); panel;
             panel = panel.parentElement && panel.parentElement.closest('.glass-panel')) {
            const rect = panel.getBoundingClientRect();
            panel.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
            panel.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
        }
    }

    // The one listener registered outside main.js: the effect is self-contained
    // and start() is its whole public surface.
    function start() {
        document.addEventListener('mousemove', (e) => {
            const alreadyQueued = spotlightEvent !== null;
            spotlightEvent = e;
            if (!alreadyQueued) requestAnimationFrame(paintSpotlight);
        }, { passive: true });
    }

    AWP.spotlight = { start };
})(window.AWP = window.AWP || {});
