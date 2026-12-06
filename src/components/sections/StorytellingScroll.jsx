import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { driverProfile } from '../../data/charlesData';

gsap.registerPlugin(ScrollTrigger);

// Kept in charlesData.js, which scripts/update-stats.mjs refreshes from the F1 API.
const STATS = [
  { value: driverProfile.stats.wins, label: 'Grand Prix wins', pad: true },
  { value: driverProfile.stats.poles, label: 'Pole positions' },
  { value: driverProfile.stats.podiums, label: 'Podiums' },
  { value: driverProfile.stats.fastestLaps, label: 'Fastest laps' },
];

const format = (n, pad) => (pad && n < 10 ? `0${n}` : `${n}`);

export default function StorytellingScroll() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Navbar theme switcher
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 50%',
        end: 'bottom 80px',
        onEnter: () => document.body.classList.add('nav-theme-dark'),
        onLeaveBack: () => document.body.classList.remove('nav-theme-dark'),
        onEnterBack: () => document.body.classList.add('nav-theme-dark'),
        onLeave: () => document.body.classList.remove('nav-theme-dark'),
      });

      // One reveal style for everything: fade up, staggered per batch as it enters
      gsap.set('.story-reveal', { opacity: 0, y: 24 });
      ScrollTrigger.batch('.story-reveal', {
        start: 'top 88%',
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', overwrite: true }),
        onLeaveBack: (els) => gsap.to(els, { opacity: 0, y: 24, duration: 0.4, overwrite: true }),
      });

      // Stats count up once when the row enters
      sectionRef.current.querySelectorAll('.stat-count').forEach((el) => {
        const target = parseInt(el.dataset.target, 10);
        const pad = el.dataset.pad === 'true';
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = format(Math.round(counter.val), pad);
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative w-full min-h-screen flex flex-col justify-center bg-[#080809] text-[#F8F9FA] z-20 scroll-mt-20 pt-28 pb-24 sm:pt-32 md:pt-40 md:pb-32 px-5 sm:px-8 md:px-10 lg:px-16 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.95)]"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Eyebrow + headline */}
        <p className="story-reveal font-mono-telemetry text-[11px] sm:text-xs tracking-[0.3em] uppercase text-neutral-500 mb-5 sm:mb-6">
          <span className="text-[#E10600]">//</span> Who he is
        </p>
        <h2 className="story-reveal font-racing font-extrabold uppercase tracking-tight leading-[0.95] text-[clamp(1.5rem,8vw,1.9rem)] md:text-[clamp(2.9rem,6.2vw,4.75rem)]">
          From Monaco
          <br />
          <span className="text-[#E10600]">to Maranello.</span>
        </h2>

        {/* Notched frame with the car */}
        <figure className="story-reveal mt-10 sm:mt-14 md:mt-16 rounded-xl sm:rounded-2xl overflow-hidden">
          <svg
            className="w-full h-auto block"
            width="100%"
            height="100%"
            viewBox="0 0 100 40"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Scuderia Ferrari car #16"
          >
            <defs>
              <clipPath id="clip-inverted" clipPathUnits="objectBoundingBox">
                <path d="M0.0998072 1H0.422076H0.749756C0.767072 1 0.774207 0.961783 0.77561 0.942675V0.807325C0.777053 0.743631 0.791844 0.731953 0.799059 0.734076H0.969813C0.996268 0.730255 1.00088 0.693206 0.999875 0.675159V0.0700637C0.999875 0.0254777 0.985045 0.00477707 0.977629 0H0.902473C0.854975 0 0.890448 0.138535 0.850165 0.138535H0.0204424C0.00408849 0.142357 0 0.180467 0 0.199045V0.410828C0 0.449045 0.0136283 0.46603 0.0204424 0.469745H0.0523086C0.0696245 0.471019 0.0735527 0.497877 0.0733523 0.511146V0.915605C0.0723903 0.983121 0.090588 1 0.0998072 1Z" />
              </clipPath>
            </defs>
            <image
              clipPath="url(#clip-inverted)"
              preserveAspectRatio="xMidYMid slice"
              width="100%"
              height="100%"
              href="/images/f1.webp"
            />
          </svg>
        </figure>

        {/* Stats: one consistent style, 2x2 on mobile, 4 across from md */}
        <dl className="grid grid-cols-2 md:grid-cols-4 mt-10 sm:mt-14 border-t border-white/10">
          {STATS.map(({ value, label, pad }, i) => (
            <div
              key={label}
              className={`story-reveal flex flex-col-reverse justify-end pt-5 pb-6 sm:pt-6 ${i % 2 ? 'pl-5 sm:pl-6 border-l border-white/10' : ''} ${i === 2 ? 'md:pl-6 md:border-l' : ''} ${i >= 2 ? 'border-t md:border-t-0 border-white/10' : ''}`}
            >
              <dt className="font-mono-telemetry text-[10px] sm:text-xs uppercase tracking-[0.2em] text-neutral-500">
                {label}
              </dt>
              <dd className="stat-count font-racing font-bold text-[#E10600] leading-none mb-3 text-[clamp(2.25rem,6vw,4rem)]" data-target={value} data-pad={pad ? 'true' : 'false'}>
                {format(Number(value), pad)}
              </dd>
            </div>
          ))}
        </dl>

        {/* Story + quote */}
        <div className="grid md:grid-cols-12 gap-10 md:gap-12 mt-12 sm:mt-16 md:mt-20">
          <p className="story-reveal md:col-span-7 text-neutral-300 text-base sm:text-lg font-light leading-relaxed">
            Born on the streets of Monte Carlo and shaped in karting under the guidance of Jules Bianchi,
            Charles Leclerc stormed through GP3 and Formula 2 on raw qualifying speed. Now in Ferrari&rsquo;s
            Car #16, he races with one mission: bringing the World Championship home to Maranello.
          </p>

          <div className="md:col-span-5 flex flex-col gap-8">
            <blockquote className="story-reveal border-l-2 border-[#E10600] pl-5 text-neutral-400 italic font-light leading-relaxed text-sm sm:text-base">
              &ldquo;Driving for Ferrari is an honor, but the only goal that matters is putting the red car back at the very top.&rdquo;
            </blockquote>
            <a
              href="#podium"
              className="story-reveal group inline-flex items-center gap-2 self-start font-racing text-xs sm:text-sm uppercase tracking-wider text-white hover:text-[#E10600] transition-colors"
            >
              Explore victories
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
