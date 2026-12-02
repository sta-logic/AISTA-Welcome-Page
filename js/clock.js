(function (AWP) {
    'use strict';

    function updateClock() {
        const now = new Date();
        document.getElementById('clock').textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const locale = AWP.i18n.dateLocale();
        document.getElementById('day-display').textContent = now.toLocaleDateString(locale, { weekday: 'long' });
        document.getElementById('date-display').textContent = now.toLocaleDateString(locale, { day: 'numeric', month: 'long' });
    }

    function start() {
        setInterval(updateClock, 1000);
        updateClock();
    }

    AWP.clock = { start, update: updateClock };
})(window.AWP = window.AWP || {});
