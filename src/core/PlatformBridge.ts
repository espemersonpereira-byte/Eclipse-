/**
 * @module Core/PlatformBridge
 * Multiplatform detection, landscape orientation locking, and Capacitor-ready hardware bridge.
 */

export interface PlatformCapabilities {
  isTouchDevice: boolean;
  isCapacitorNative: boolean;
  isStandalonePWA: boolean;
  isPortraitViewport: boolean;
}

export class PlatformBridge {
  public static detectCapabilities(): PlatformCapabilities {
    if (typeof window === 'undefined') {
      return {
        isTouchDevice: false,
        isCapacitorNative: false,
        isStandalonePWA: false,
        isPortraitViewport: false,
      };
    }

    const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const hasTouchPoints = navigator.maxTouchPoints > 0;
    const isNarrowScreen = window.innerWidth <= 1024;
    const isTouchDevice = hasCoarsePointer || (hasTouchPoints && isNarrowScreen);

    const isCapacitorNative = Boolean(
      (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
    );

    const isStandalonePWA =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    const isPortraitViewport = window.innerHeight > window.innerWidth;

    return {
      isTouchDevice,
      isCapacitorNative,
      isStandalonePWA,
      isPortraitViewport,
    };
  }

  public static triggerHapticFeedback(durationMs = 18): void {
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(durationMs);
      }
    } catch {
      // Ignore on unsupported devices
    }
  }

  public static async requestLandscapeFullscreen(): Promise<void> {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      const orientation = screen.orientation as unknown as {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation?.lock) {
        await orientation.lock('landscape');
      }
    } catch {
      // Orientation lock is optional on desktop browsers
    }
  }
}
