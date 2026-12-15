import { useEffect, useRef, useState } from 'react';
import { useFullscreen } from '../lib/fullscreen';

const IDLE_HIDE_MS = 4000;
const CONTROL_ATTR = 'data-fullscreen-control';

/**
 * Minimal fullscreen activation control.
 *
 * - Shown only while not in fullscreen (and only if the browser supports it).
 * - Fades out after a few seconds without pointer movement; reappears on
 *   movement or keyboard focus.
 * - The first click/tap anywhere on the page also enters fullscreen, since
 *   browsers require a user gesture. Pressing "F" toggles fullscreen.
 * - After the user exits fullscreen (e.g. Esc), the button comes back so
 *   fullscreen can be re-entered.
 */
export default function FullscreenControl() {
  const { supported, active, enter, toggle } = useFullscreen();
  const [awake, setAwake] = useState(true);
  const armed = useRef(true);

  // First user gesture anywhere enters fullscreen once.
  useEffect(() => {
    if (!supported || active || !armed.current) return;

    const onGesture = (event: Event) => {
      const target = event.target as Element | null;
      if (target?.closest(`[${CONTROL_ATTR}]`)) return; // the button handles itself
      armed.current = false;
      void enter();
    };

    window.addEventListener('pointerup', onGesture, { once: true });
    return () => window.removeEventListener('pointerup', onGesture);
  }, [supported, active, enter]);

  // "F" key toggles fullscreen.
  useEffect(() => {
    if (!supported) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'f' || event.ctrlKey || event.metaKey || event.altKey) return;
      armed.current = false;
      void toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [supported, toggle]);

  // Auto-hide the button when idle.
  useEffect(() => {
    if (!supported || active) return;
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setAwake(true);
      clearTimeout(timer);
      timer = setTimeout(() => setAwake(false), IDLE_HIDE_MS);
    };
    wake();
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('touchstart', wake, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('touchstart', wake);
    };
  }, [supported, active]);

  if (!supported || active) return null;

  return (
    <button
      type="button"
      {...{ [CONTROL_ATTR]: '' }}
      onClick={() => {
        armed.current = false;
        void enter();
      }}
      aria-label="Enter fullscreen"
      title="Enter fullscreen (F)"
      className={`absolute bottom-4 right-4 z-20 grid size-12 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-opacity duration-500 hover:bg-black/75 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        awake ? 'opacity-80' : 'pointer-events-none opacity-0'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
      </svg>
    </button>
  );
}
