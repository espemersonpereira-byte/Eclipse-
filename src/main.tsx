import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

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
