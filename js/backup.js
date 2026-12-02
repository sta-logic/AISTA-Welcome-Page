(function (AWP) {
    'use strict';

    // Export / import UI. The data rules live in storage.js.
    const t = (key, params) => AWP.i18n.t(key, params);
    const WARN = 'fa-solid fa-triangle-exclamation';

    function exportData() {
        const blob = new Blob([JSON.stringify(AWP.storage.buildExport(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aista-welcome-page-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function triggerImport() {
        document.getElementById('import-file').click();
    }

    function importData(e) {
        const file = e.target.files[0];
        // Reset the input so re-picking the same file fires change again.
        e.target.value = '';
        if (!file) return;

        const storage = AWP.storage;
        const dialogs = AWP.dialogs;
        const reader = new FileReader();
        reader.onload = async function (loadEvent) {
            let data;
            try {
                data = JSON.parse(loadEvent.target.result);
            } catch (err) {
                console.error(err);
                await dialogs.alert(t('backup.importFailed'), t('backup.invalidJson'), WARN);
                return;
            }

            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                await dialogs.alert(t('backup.importFailed'), t('backup.invalidFile'), WARN);
                return;
            }

            const { entries, accepted, rejected } = storage.normalizeImport(data);

            if (accepted.length === 0) {
                await dialogs.alert(t('backup.importFailed'), t('backup.nothingRecognized'), WARN);
                return;
            }

            const message = [
                t('backup.restoreMessage', { count: accepted.length, keys: accepted.join(', ') }),
                rejected.length ? t('backup.skipped', { keys: rejected.join(', ') }) : '',
                t('backup.overwriteWarning')
            ].filter(Boolean).join('\n\n');
            const proceed = await dialogs.confirm({
                title: t('backup.restoreTitle'),
                message,
                confirmLabel: t('backup.restoreConfirm'),
                danger: true
            });
            if (!proceed) return;

            if (!storage.applyImport(entries)) {
                await dialogs.alert(t('backup.importFailed'), t('backup.writeFailed'), WARN);
                return;
            }

            await dialogs.alert(t('backup.doneTitle'), t('backup.doneMessage'), 'fa-solid fa-circle-check');
            location.reload();
        };
        reader.onerror = function () {
            dialogs.alert(t('backup.importFailed'), t('backup.readFailed'), WARN);
        };
        reader.readAsText(file);
    }

    AWP.backup = { exportData, triggerImport, importData };
})(window.AWP = window.AWP || {});
