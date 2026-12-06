import React, { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ArchiveZoomParallax() {
  const sectionRef = useRef(null);
  const irisTriggerRef = useRef(null);
  const whiteCanvasRef = useRef(null);
  const edgeRingRef = useRef(null);

  const containerRef = useRef(null);

  // Minimal circle reveal transition & navbar theme synchronization
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Circle reveal: a white disc grows from the center to uncover the Archive canvas
      ScrollTrigger.create({
        trigger: irisTriggerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;

          // Circle grows from a small dot until it just clears the viewport corners
          // (half the diagonal), so the reveal finishes exactly at the end of the scroll.
          const w = window.innerWidth;
          const h = window.innerHeight;
          const radius = (0.02 + 0.98 * p) * Math.hypot(w, h) / 2;
          if (whiteCanvasRef.current) {
            const clip = `circle(${radius.toFixed(1)}px at 50% 50%)`;
            whiteCanvasRef.current.style.clipPath = clip;
            whiteCanvasRef.current.style.webkitClipPath = clip;
          }

          // Thin red edge tracks the circle, then fades as it leaves the screen
          if (edgeRingRef.current) {
            const size = `${(radius * 2).toFixed(1)}px`;
            edgeRingRef.current.style.width = size;
            edgeRingRef.current.style.height = size;
            edgeRingRef.current.style.opacity = p < 0.7 ? 1 : Math.max(0, (1 - p) / 0.3);
          }

          // As iris dilates (p >= 0.45), harmonize container & section backgrounds to #F9F9FB
          // so no black gap/seam ever peeks through between the entrance and parallax stages!
          const isWhiteActive = p >= 0.45;
          if (irisTriggerRef.current) {
            irisTriggerRef.current.style.backgroundColor = isWhiteActive ? '#F9F9FB' : '#0A0A0A';
          }
          if (sectionRef.current) {
            sectionRef.current.style.backgroundColor = isWhiteActive ? '#F9F9FB' : '#0A0A0A';
          }

          // Navbar Theme Switch:
          if (p >= 0.65) {
            document.body.classList.remove('nav-theme-dark');
          } else {
            document.body.classList.add('nav-theme-dark');
          }
        },
        onLeave: () => {
          if (irisTriggerRef.current) irisTriggerRef.current.style.backgroundColor = '#F9F9FB';
          if (sectionRef.current) sectionRef.current.style.backgroundColor = '#F9F9FB';
          document.body.classList.remove('nav-theme-dark');
        },
        onLeaveBack: () => {
          if (irisTriggerRef.current) irisTriggerRef.current.style.backgroundColor = '#0A0A0A';
          if (sectionRef.current) sectionRef.current.style.backgroundColor = '#0A0A0A';
          document.body.classList.add('nav-theme-dark');
        },
      });

      // 2. Navbar Theme for Zoom Parallax stage & exit to Socials/Footer
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onEnter: () => document.body.classList.remove('nav-theme-dark'),
        onLeaveBack: () => document.body.classList.remove('nav-theme-dark'),
        onLeave: () => document.body.classList.add('nav-theme-dark'),
        onEnterBack: () => document.body.classList.remove('nav-theme-dark'),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Center Hero (Charles Leclerc): Zooms in, pauses, then shrinks back into the distance
  const scaleCenter = useTransform(
    scrollYProgress,
    [0, 0.36, 0.42, 0.72, 1],
    [1, 1.45, 1.45, 0.75, 0.75],
    { clamp: true }
  );

  // Outer photos scale outward during zoom, then recede during exit
  const scaleTop = useTransform(scrollYProgress, [0, 0.36, 0.42, 0.72, 1], [1, 3.2, 3.2, 2.0, 2.0], { clamp: true });
  const scaleRight = useTransform(scrollYProgress, [0, 0.36, 0.42, 0.72, 1], [1, 3.2, 3.2, 2.0, 2.0], { clamp: true });
  const scaleLeft = useTransform(scrollYProgress, [0, 0.36, 0.42, 0.72, 1], [1, 2.8, 2.8, 1.8, 1.8], { clamp: true });

  const scaleBottomLeft = useTransform(scrollYProgress, [0, 0.36, 0.42, 0.72, 1], [1, 2.3, 2.3, 1.5, 1.5], { clamp: true });
  const scaleBottomCenter = useTransform(scrollYProgress, [0, 0.36, 0.42, 0.72, 1], [1, 2.6, 2.6, 1.7, 1.7], { clamp: true });
  const scaleBottomRight = useTransform(scrollYProgress, [0, 0.36, 0.42, 0.72, 1], [1, 2.5, 2.5, 1.6, 1.6], { clamp: true });

  // Smooth Fade Out synced with the overlap rise (0.42 to 0.72)
  const canvasOpacity = useTransform(
    scrollYProgress,
    [0, 0.42, 0.72, 1],
    [1, 1, 0, 0],
    { clamp: true }
  );

  const pictures = [
    {
      id: 'center',
      src: '/images/leclercmain.jpg',
      alt: 'Charles Leclerc Center Focus',
      label: 'CHARLES LECLERC // #16',
      scale: scaleCenter,
      wrapperStyle: { width: 'clamp(130px, 25vw, 360px)', height: 'clamp(190px, 34vh, 460px)' },
      imgStyle: 'object-top object-cover',
      zIndex: 25,
      shadow: 'shadow-[0_20px_35px_rgba(0,0,0,0.18)] ring-1 ring-black/5',
    },
    {
      id: 'top',
      src: '/images/pitstop.jpg',
      alt: 'Scuderia Ferrari Pitstop',
      label: 'SF PIT CREW // MARANELLO',
      scale: scaleTop,
      wrapperStyle: { width: 'clamp(170px, 34vw, 480px)', height: 'clamp(140px, 28vh, 380px)', top: '-34vh', left: '0vw' },
      imgStyle: 'object-center object-cover',
      zIndex: 30,
      shadow: 'shadow-[0_16px_30px_rgba(0,0,0,0.14)]',
    },
    {
      id: 'left',
      src: '/images/steering-wheel.jpg',
      alt: 'F1 Steering Wheel Cockpit',
      label: 'COCKPIT // STEERING WHEEL',
      scale: scaleLeft,
      wrapperStyle: { width: 'clamp(110px, 19vw, 280px)', height: 'clamp(180px, 44vh, 560px)', top: '-8vh', left: '-31vw' },
      imgStyle: 'object-center object-cover',
      zIndex: 30,
      shadow: 'shadow-[0_16px_30px_rgba(0,0,0,0.14)]',
    },
    {
      id: 'right',
      src: '/images/sparks.jpg',
      alt: 'Ferrari SF-24 Sparks',
      label: 'FERRARI SF-24 // SPARKS',
      scale: scaleRight,
      wrapperStyle: { width: 'clamp(130px, 24vw, 340px)', height: 'clamp(130px, 26vh, 350px)', top: '-2vh', left: '32vw' },
      imgStyle: 'object-center object-cover',
      zIndex: 30,
      shadow: 'shadow-[0_16px_30px_rgba(0,0,0,0.14)]',
    },
    {
      id: 'bottom-left',
      src: '/images/monaco-track.jpg',
      alt: 'Ferrari F1 Car Track Action',
      label: 'MONACO // ON TRACK',
      scale: scaleBottomLeft,
      wrapperStyle: { width: 'clamp(160px, 32vw, 440px)', height: 'clamp(130px, 24vh, 320px)', top: '30vh', left: '-28vw' },
      imgStyle: 'object-[50%_90%] object-cover',
      zIndex: 15,
      shadow: 'shadow-[0_12px_24px_rgba(0,0,0,0.12)]',
    },
    {
      id: 'bottom-center',
      src: '/images/celebration.jpg',
      alt: 'Charles Podium Triumph',
      label: 'PODIUM // MONACO 2024',
      scale: scaleBottomCenter,
      wrapperStyle: { width: 'clamp(110px, 20vw, 280px)', height: 'clamp(130px, 25vh, 340px)', top: '31vh', left: '6vw' },
      imgStyle: 'object-center object-cover',
      zIndex: 15,
      shadow: 'shadow-[0_12px_24px_rgba(0,0,0,0.12)]',
    },
    {
      id: 'bottom-right',
      src: '/images/tifosi.jpg',
      alt: 'Tifosi Red Sea Monza',
      label: 'TIFOSI // MONZA',
      scale: scaleBottomRight,
      wrapperStyle: { width: 'clamp(100px, 16vw, 230px)', height: 'clamp(105px, 18vh, 250px)', top: '25vh', left: '29vw' },
      imgStyle: 'object-center object-cover',
      zIndex: 15,
      shadow: 'shadow-[0_12px_24px_rgba(0,0,0,0.12)]',
    },
  ];

  return (
    <section
      id="archive-parallax"
      ref={sectionRef}
      className="relative z-30 w-full text-[#0A0A0A] bg-[#0A0A0A] transition-colors duration-300"
    >
      {/* ========================================================================= */}
      {/* PHASE 1: MINIMAL CIRCLE REVEAL INTO THE WHITE ARCHIVE (140vh)              */}
      {/* ========================================================================= */}
      <div ref={irisTriggerRef} className="relative h-[140vh] w-full bg-[#0A0A0A] transition-colors duration-300">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center transition-colors duration-300">
          {/* 1. Revealed White Canvas (Visual Log Editorial Entrance) */}
          <div
            ref={whiteCanvasRef}
            className="absolute inset-0 bg-[#F9F9FB] flex flex-col items-center justify-center text-[#0A0A0A] z-10 will-change-[clip-path]"
            style={{ clipPath: 'circle(0px at 50% 50%)', WebkitClipPath: 'circle(0px at 50% 50%)' }}
          >
            {/* Subtle Horizon Vignette */}
            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-black/[0.04] to-transparent pointer-events-none" />

            <div className="max-w-5xl text-center px-4 sm:px-6 flex flex-col items-center select-none">
              <p className="font-mono-telemetry text-xs sm:text-sm tracking-[0.3em] text-[#E10600] uppercase font-bold mb-3">
                SCUDERIA FERRARI // RAW ARCHIVE
              </p>
              <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-racing font-extrabold text-[#0A0A0A] tracking-tight uppercase leading-none whitespace-nowrap">
                VISUAL LOG
              </h2>
              <p className="mt-4 font-mono-telemetry text-[10px] sm:text-xs text-neutral-500 uppercase tracking-[0.25em] whitespace-normal sm:whitespace-nowrap max-w-[92vw]">
                HIGH-SPEED EXPOSURE · 1/8000s // ON-TRACK TELEMETRY
              </p>
            </div>

            {/* Scroll Cue Indicator */}
            <div className="absolute bottom-10 flex flex-col items-center gap-1.5 opacity-60 pointer-events-none">
              <span className="font-mono-telemetry text-[9px] uppercase tracking-[0.3em] text-neutral-500 font-semibold">
                SCROLL TO ZOOM ARCHIVE
              </span>
              <div className="w-px h-6 bg-[#E10600]" />
            </div>
          </div>

          {/* 2. Thin red edge riding the circle's rim */}
          <div
            ref={edgeRingRef}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 rounded-full border border-[#E10600] pointer-events-none"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PHASE 2: 3D EDITORIAL ZOOM PARALLAX GALLERY (260vh)                       */}
      {/* ========================================================================= */}
      <div ref={containerRef} className="relative h-[260vh] w-full bg-[#F9F9FB]">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-[#F9F9FB]">
          <motion.div
            style={{
              opacity: canvasOpacity,
            }}
            className="relative w-full h-full flex items-center justify-center"
          >
            <div className="relative w-full h-full flex items-center justify-center">
              {pictures.map((pic) => (
                <motion.div
                  key={pic.id}
                  style={{
                    scale: pic.scale,
                  }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <div
                    className={`group relative pointer-events-auto overflow-hidden bg-white ${pic.shadow}`}
                    style={{
                      ...pic.wrapperStyle,
                      zIndex: pic.zIndex,
                      transform: 'translateZ(0)',
                      backfaceVisibility: 'hidden',
                    }}
                  >
                    <img
                      src={pic.src}
                      alt={pic.alt}
                      className={`w-full h-full ${pic.imgStyle}`}
                      loading="lazy"
                      decoding="async"
                      width="600"
                      height="400"
                    />
                    {/* Telemetry label — fades in on hover */}
                    <div className="absolute inset-x-0 bottom-0 px-2 py-1.5 bg-gradient-to-t from-black/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                      <span className="font-mono-telemetry text-[8px] text-white/85 uppercase tracking-widest leading-none">
                        {pic.label}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
