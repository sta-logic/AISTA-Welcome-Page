(function (AWP) {
    'use strict';

    // Replaces alert() / confirm() / prompt(), which block the event loop, cannot
    // be styled, and are suppressed outright in some embedding contexts.
    let dialogResolve = null;
    const t = (key) => AWP.i18n.t(key);

    function close(result) {
        document.getElementById('ui-dialog').classList.add('opacity-0', 'pointer-events-none');
        document.getElementById('ui-dialog-content').classList.add('scale-95');
        const resolve = dialogResolve;
        dialogResolve = null;
        if (resolve) resolve(result);
    }

    function isOpen() {
        return !!dialogResolve;
    }

    // Button labels default to the active language at call time.
    function open({ title, message = '', icon = 'fa-solid fa-circle-question',
                    confirmLabel = t('dialog.ok'), cancelLabel = t('dialog.cancel'),
                    showCancel = true, input = null, danger = false }) {
        // Opening a second dialog would strand the first promise unresolved.
        if (dialogResolve) close(null);

        document.getElementById('ui-dialog-title').textContent = title;
        const messageEl = document.getElementById('ui-dialog-message');
        messageEl.textContent = message;
        messageEl.classList.toggle('hidden', !message);
        document.getElementById('ui-dialog-icon').className =
            `${icon} ${danger ? 'text-red-400' : 'text-primary'}`;

        const inputWrap = document.getElementById('ui-dialog-input-wrap');
        const inputEl = document.getElementById('ui-dialog-input');
        inputWrap.classList.toggle('hidden', input === null);
        if (input !== null) {
            inputEl.value = input.value || '';
            inputEl.placeholder = input.placeholder || '';
        }

        const confirmBtn = document.getElementById('ui-dialog-confirm');
        confirmBtn.textContent = confirmLabel;
        confirmBtn.className = 'flex-grow py-3 rounded-xl text-white transition-all text-sm font-bold ' +
            (danger ? 'bg-red-500 hover:bg-red-500/80' : 'bg-primary hover:bg-primary/80 shadow-glow-pink');

        const cancelBtn = document.getElementById('ui-dialog-cancel');
        cancelBtn.textContent = cancelLabel;
        cancelBtn.classList.toggle('hidden', !showCancel);

        document.getElementById('ui-dialog').classList.remove('opacity-0', 'pointer-events-none');
        document.getElementById('ui-dialog-content').classList.remove('scale-95');
        setTimeout(() => (input !== null ? inputEl : confirmBtn).focus(), 60);

        return new Promise(resolve => { dialogResolve = resolve; });
    }

    const alert = (title, message, icon) =>
        open({ title, message, icon: icon || 'fa-solid fa-circle-info', showCancel: false });

    const confirm = ({ title, message = '', confirmLabel = t('dialog.ok'), danger = false }) =>
        open({
            title, message, confirmLabel, danger,
            icon: danger ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-question'
        }).then(result => result === true);

    const prompt = ({ title, message = '', placeholder = '', value = '', confirmLabel = t('dialog.add') }) =>
        open({
            title, message, confirmLabel, icon: 'fa-solid fa-pen',
            input: { placeholder, value }
        }).then(result => (typeof result === 'string' ? result : null));

    AWP.dialogs = { open, close, isOpen, alert, confirm, prompt };
})(window.AWP = window.AWP || {});
