// Shared, early PWA theme initialization (all app pages).
(function () {
    const root = document.documentElement;
    try {
        root.dataset.theme = !root.hasAttribute('data-pwa-fixed-light') && localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
    } catch (_) { root.dataset.theme = 'light'; }
    function syncStatusBar() {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = root.dataset.theme === 'dark' ? '#1e1e1e' : '#ffffff';
    }
    syncStatusBar();
    new MutationObserver(syncStatusBar).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
