import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// Fired when the "16" window starts zooming through, so the hero can play its intro.
export const HERO_REVEAL_EVENT = 'hero:reveal';

// Center of the "1" stem, as a fraction of the "16" bbox (measured on Syne 800:
// stem spans x 0.137-0.288, y 0.36-0.77). The zoom dives into this solid stroke.
const ZOOM_ORIGIN = { x: 0.21, y: 0.565 };

const NUMBER_STYLE = { fontSize: 'min(34vmin, 300px)', fontWeight: 800, letterSpacing: '-0.04em' };

export default function LoadingScreen({ onLoaded, onComplete }) {
  const [isCompleted, setIsCompleted] = useState(false);

  const containerRef = useRef(null);
  const holeRef = useRef(null);
  const inkRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const zoomOriginPoint = () => {
      const b = holeRef.current.getBBox();
      return { x: b.x + b.width * ZOOM_ORIGIN.x, y: b.y + b.height * ZOOM_ORIGIN.y };
    };

    const tl = gsap.timeline({
      delay: 0.2,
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

      // 2. Ink drops away: the "16" becomes a window onto the hero
      .to(inkRef.current, { opacity: 0, duration: 0.3, ease: 'power2.out' }, '+=0.35')
      .to(labelRef.current, { opacity: 0, duration: 0.3 }, '<')

      // 3. Zoom through the window until it swallows the screen
      .add(() => {
        onLoaded?.();
        window.dispatchEvent(new Event(HERO_REVEAL_EVENT));
      }, '+=0.35')
      .addLabel('zoom')
      // Slide the stem to the viewport center first, so the zoom lands dead center
      // instead of drifting in from the left...
      .to(holeRef.current, {
        x: () => window.innerWidth / 2 - zoomOriginPoint().x,
        y: () => window.innerHeight / 2 - zoomOriginPoint().y,
        duration: 0.6,
        ease: 'power3.inOut',
      }, 'zoom')
      // ...while the zoom builds slowly and then explodes through the stem.
      .to(holeRef.current, {
        scale: 90,
        transformOrigin: `${ZOOM_ORIGIN.x * 100}% ${ZOOM_ORIGIN.y * 100}%`,
        duration: 1.1,
        ease: 'expo.in',
      }, 'zoom')
      // ponytail: fade covers any glyph gap the origin misses on odd fonts/viewports
      .to(containerRef.current, { opacity: 0, duration: 0.3, ease: 'power1.out' }, '-=0.3');

    return () => {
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
