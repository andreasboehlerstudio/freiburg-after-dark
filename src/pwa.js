// Capacitor packages their own assets. The service worker is only for the
// installable browser version and never intercepts native storefront billing.
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !globalThis.Capacitor?.isNativePlatform?.()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('Offline cache unavailable:', error);
    });
  }, { once: true });
}
