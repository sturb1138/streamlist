// Registers the service worker in public/sw.js.

export default function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return; // very old browsers: the app still works, just not offline
  if (!import.meta.env.PROD) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('[StreamList] Service worker registered. Scope:', registration.scope);
      })
      .catch((error) => {
        console.error('[StreamList] Service worker registration failed:', error);
      });
  });
}
