'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const INTRO_SESSION_KEY = 'yash_intro_seen';

export function IntroVideoGate({ children }: { children: React.ReactNode }) {
  const [showIntro, setShowIntro] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const dismiss = useCallback(() => {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Storage may be unavailable in restricted browsing contexts.
    }
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1') return;
    } catch {
      // Ignore storage access errors and allow intro playback once.
    }

    setShowIntro(true);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const timeout = window.setTimeout(dismiss, 12000);
    const playPromise = videoRef.current?.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => dismiss());
    }
    return () => window.clearTimeout(timeout);
  }, [showIntro, dismiss]);

  return (
    <>
      {children}
      {showIntro && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
          role="dialog"
          aria-modal="true"
          aria-label="Yash Universal introduction video"
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            preload="metadata"
            onEnded={dismiss}
            onError={dismiss}
            className="h-full w-full object-cover"
          >
            <source src="/media/yash-universal-intro.mp4" type="video/mp4" />
          </video>
          <button
            type="button"
            onClick={dismiss}
            className="absolute bottom-6 end-6 rounded-full border border-white/30 bg-[#102b4d]/80 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-[#102b4d] cursor-pointer"
          >
            Skip Intro
          </button>
        </div>
      )}
    </>
  );
}
