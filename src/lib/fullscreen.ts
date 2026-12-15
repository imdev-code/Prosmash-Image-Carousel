import { useCallback, useEffect, useState } from 'react';

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

const doc = () => document as FullscreenDocument;

const isActive = () => Boolean(doc().fullscreenElement ?? doc().webkitFullscreenElement);
const isSupported = () => Boolean(doc().fullscreenEnabled ?? doc().webkitFullscreenEnabled);

/**
 * Tracks browser fullscreen state and exposes enter/exit/toggle helpers.
 * Initial state is "unsupported / inactive" so server and client markup match;
 * the real values are read after hydration.
 */
export function useFullscreen() {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(isActive());
    setSupported(isSupported());
    sync();
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  const enter = useCallback(async () => {
    if (isActive()) return;
    try {
      const el = document.documentElement as FullscreenElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } else {
        await el.webkitRequestFullscreen?.();
      }
    } catch (error) {
      // Browsers reject this without a user gesture or when blocked by policy.
      console.warn('[ImageCarousel] Fullscreen request was not allowed:', error);
    }
  }, []);

  const exit = useCallback(async () => {
    if (!isActive()) return;
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else await doc().webkitExitFullscreen?.();
    } catch (error) {
      console.warn('[ImageCarousel] Could not exit fullscreen:', error);
    }
  }, []);

  const toggle = useCallback(() => (isActive() ? exit() : enter()), [enter, exit]);

  return { supported, active, enter, exit, toggle };
}
