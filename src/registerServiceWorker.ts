// Service Worker registration utility for school student registration PWA

export function register() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      const swUrl = '/sw.js';

      navigator.serviceWorker.register(swUrl)
        .then((registration) => {
          console.log('[PWA] ServiceWorker successfully registered with scope:', registration.scope);

          // Handle updates in Service Worker
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker == null) return;

            installingWorker.onstatechange = () => {
              if (installingWorker.state === 'installed') {
                if (navigator.serviceWorker.controller) {
                  // New content is available; please refresh.
                  console.log('[PWA] New update is available. Please reload the application.');
                  window.dispatchEvent(new CustomEvent('sw-update-available'));
                } else {
                  // Content is cached for offline use.
                  console.log('[PWA] Content is cached for offline use.');
                  window.dispatchEvent(new CustomEvent('sw-cached-offline'));
                }
              }
            };
          };
        })
        .catch((error) => {
          console.error('[PWA] Error registering ServiceWorker:', error);
        });
    });
  } else if ('serviceWorker' in navigator && import.meta.env.DEV) {
    // In development mode, we can register it too, or log the registration attempt
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('[PWA - Dev] ServiceWorker active in dev scope:', registration.scope);
        })
        .catch((error) => {
          console.warn('[PWA - Dev] ServiceWorker registration failed in dev:', error);
        });
    });
  }
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error(error.message);
      });
  }
}
