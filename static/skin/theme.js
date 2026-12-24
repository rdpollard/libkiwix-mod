(function () {
    const attribute = 'data-kiwix-appearance';
    const storageKey = 'kiwix-mod.appearance:' + new URL('../', document.currentScript.src).pathname;
    let storage;
    let select;
    let unsaved = false;

    function apply(value) {
        const mode = value === 'light' || value === 'dark' ? value : 'system';
        if (mode === 'system') {
            document.documentElement.removeAttribute(attribute);
        } else {
            document.documentElement.setAttribute(attribute, mode);
        }
        if (select) {
            select.value = mode;
        }
        window.dispatchEvent(new Event('kiwix:appearance-change'));
    }

    function restore() {
        try {
            storage = window.localStorage;
            apply(storage.getItem(storageKey));
        } catch {
            apply(null);
        }
    }

    restore();
    window.addEventListener('storage', (event) => {
        if (!unsaved && event.storageArea === storage && (event.key === storageKey || event.key === null)) {
            apply(event.newValue);
        }
    });
    window.addEventListener('pageshow', (event) => {
        if (event.persisted && !unsaved) {
            restore();
        }
    });
    document.addEventListener('DOMContentLoaded', () => {
        const control = document.querySelector('.kiwix-appearance');
        if (!control) {
            return;
        }
        select = control.querySelector('select');
        select.value = document.documentElement.getAttribute(attribute) || 'system';
        control.hidden = false;
        select.addEventListener('change', () => {
            const mode = select.value;
            apply(mode);
            try {
                if (mode === 'system') {
                    window.localStorage.removeItem(storageKey);
                } else {
                    window.localStorage.setItem(storageKey, mode);
                }
                unsaved = false;
            } catch {
                unsaved = true;
            }
        });
    });
})();
