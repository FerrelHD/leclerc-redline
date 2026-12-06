import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// Fired when the "16" window starts zooming through, so the hero can play its intro.
export const HERO_REVEAL_EVENT = 'hero:reveal';

const NUMBER_STYLE = { fontSize: 'min(34vmin, 300px)', fontWeight: 800, letterSpacing: '-0.04em' };

export default function LoadingScreen({ onLoaded, onComplete }) {
  const [isCompleted, setIsCompleted] = useState(false);

  const containerRef = useRef(null);
  const holeRef = useRef(null);
  const inkRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        setIsCompleted(true);
        document.body.style.overflow = '';
        onComplete?.();
      },
    });

    // 1. "16" draws its outline, then fills in
    tl.fromTo(inkRef.current, { strokeDashoffset: 600 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' })
      .fromTo(labelRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.2)
      .to(inkRef.current, { fill: '#080809', duration: 0.35, ease: 'power1.in' }, '-=0.15')

      // Heavy layout work (ScrollTrigger.refresh via onLoaded) runs while the solid
      // "16" sits still, so its long task can't stutter the window or the zoom.
      .add(() => onLoaded?.(), '+=0.05')

      // 2. Ink drops away: the "16" becomes a window onto the hero
      .to(inkRef.current, { opacity: 0, duration: 0.3, ease: 'power2.out' }, '+=0.3')
      .to(labelRef.current, { opacity: 0, duration: 0.3 }, '<')

      // 3. Zoom through the window until it swallows the screen
      .add(() => window.dispatchEvent(new Event(HERO_REVEAL_EVENT)), '+=0.35')
      // Zoom straight out of the viewport center. The "6" is solid ink there
      // (measured: stroke spans ~35-56% of the glyph height at its midline),
      // so the window grows in place with no sideways drift.
      .to(holeRef.current, {
        scale: 90,
        svgOrigin: () => `${window.innerWidth / 2} ${window.innerHeight / 2}`,
        duration: 1.1,
        ease: 'expo.in',
      })
      // ponytail: fade covers any glyph gap the origin misses on odd fonts/viewports
      .to(containerRef.current, { opacity: 0, duration: 0.3, ease: 'power1.out' }, '-=0.3');

    // Boot work (React mounting every section, WebGL shader compiles, image decodes)
    // shows up as 300-600 ms long tasks in the first ~2 s. Hold on the plain red
    // curtain until the page has loaded so the "16" draws on a quiet main thread.
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      // Two frames: let the load-event work flush before the first tween frame.
      requestAnimationFrame(() => requestAnimationFrame(() => tl.play()));
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    // ponytail: hard cap so a slow network never leaves a blank red screen; tune if needed
    const fallback = setTimeout(start, 2500);

    return () => {
      window.removeEventListener('load', start);
      clearTimeout(fallback);
      tl.kill();
      document.body.style.overflow = '';
    };
  }, [onLoaded, onComplete]);

  if (isCompleted) return null;

  return (
    <div
      ref={containerRef}
      id="loading-screen"
      className="fixed inset-0 z-[9999] select-none pointer-events-auto cursor-wait"
    >
      <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs>
          <mask id="loader-16-window">
            <rect width="100%" height="100%" fill="white" />
            <text
              ref={holeRef}
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
              className="font-racing"
              style={NUMBER_STYLE}
              fill="black"
            >
              16
            </text>
          </mask>
        </defs>

        {/* Ferrari red curtain with a "16"-shaped hole */}
        <rect width="100%" height="100%" fill="#E10600" mask="url(#loader-16-window)" />

        {/* Ink "16" plugging the hole (red = invisible on the curtain) until the window opens */}
        <text
          ref={inkRef}
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
          className="font-racing"
          style={NUMBER_STYLE}
          fill="#E10600"
          stroke="#080809"
          strokeWidth="2"
          strokeDasharray="600"
        >
          16
        </text>
      </svg>

      <span
        ref={labelRef}
        className="absolute bottom-8 sm:bottom-12 inset-x-0 text-center font-mono-telemetry text-[10px] sm:text-[11px] font-bold text-[#080809] uppercase tracking-[0.3em]"
        style={{ opacity: 0 }}
      >
        Charles Leclerc
      </span>
    </div>
  );
}
