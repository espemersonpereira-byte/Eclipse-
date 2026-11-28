import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register the PWA service worker safely without unhandled rejections in sandboxed/cross-origin preview iframes
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let isCrossOriginIframe = false;
  try {
    isCrossOriginIframe = window.self !== window.top && window.top?.location.origin !== window.location.origin;
  } catch {
    isCrossOriginIframe = true;
  }

  if (isCrossOriginIframe) {
    // Clean up any stale dev-sw.js registration from earlier sessions inside cross-origin preview iframes
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => {
        for (const reg of regs) {
          const url =
            reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || '';
          if (url.includes('dev-sw.js')) {
            reg.unregister().catch(() => {});
          }
        }
      })
      .catch(() => {});
  } else {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Ignore transient or browser-restricted SW registration errors silently
      },
    });
  }
}

// Prevent pinch-to-zoom, gesture zoom, Ctrl+wheel zoom, and double-tap zoom on mobile & desktop browsers
if (typeof window !== 'undefined') {
  const preventZoomGesture = (e: Event) => {
    e.preventDefault();
  };

  document.addEventListener('gesturestart', preventZoomGesture, { passive: false });
  document.addEventListener('gesturechange', preventZoomGesture, { passive: false });
  document.addEventListener('gestureend', preventZoomGesture, { passive: false });

  window.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 280 && e.touches.length === 0) {
        // Prevent double-tap browser zoom while still allowing normal button taps
        const target = e.target as HTMLElement | null;
        if (!target || !target.closest('button, input, a, [role="button"]')) {
          e.preventDefault();
        }
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );
}

createRoot(document.getElementById('root')!).render(<App />);
