import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isMobile = () => window.matchMedia('(max-width: 768px)').matches;
// Phones and small/older laptops: draw the heavy WebGL layers at lower quality from the start.
export const isLowEnd = () => isMobile() || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
// Shared scroll depth (0 = surface, 1 = abyss), read by the Three.js layer without re-rendering React.
// `dive` is the hero's own 0..1 progress (sky -> surface -> submerged), read by the WebGL ocean.
export const depth = { p: 0, dive: 0 };
let lenis = null;

export function startDive() {
  const tick = (t) => lenis?.raf(t * 1000);
  if (!reduced()) {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }
  const water = ['#0B6D94', '#075477', '#043B5A', '#02283F', '#011925', '#000B12'];
  const tl = gsap.timeline({
    scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 1.2,
      onUpdate: (s) => { depth.p = s.progress; } },
  });
  water.slice(1).forEach((c, i) => tl.to('.ocean', { '--water': c, duration: 1, ease: 'none' }, i));

  // The dive-in: the hero stays pinned while the camera sinks through the waterline. The sky, sun
  // and sea are drawn by the WebGL ocean (three/Ocean.jsx) from `depth.dive`; here we only drive that
  // value, fade the hero copy out, and release a burst of bubbles at the moment of submersion.
  let crossed = false;
  gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=130%', scrub: 1, pin: true, pinSpacing: true,
      onUpdate: (s) => {
        depth.dive = s.progress;
        if (!crossed && s.progress > 0.34) {
          crossed = true;
          gsap.fromTo('.burst span', { opacity: 1, y: 0, scale: 0.5 },
            { opacity: 0, y: () => -(120 + Math.random() * 160), scale: 1.15, duration: 2.2, stagger: 0.04, ease: 'power1.out' });
        } else if (crossed && s.progress < 0.2) crossed = false;
      } },
  })
    .to('.hero-copy', { y: -70, opacity: 0, ease: 'none', duration: 0.38 }, 0)
    .set({}, {}, 1); // spacer: the timeline (and so the scrub) spans the full 0..1

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.6, stagger: 0.14, ease: 'power2.out' }),
  });
  return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; ScrollTrigger.getAll().forEach((s) => s.kill()); };
}

export function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -40, duration: 2.2 });
  else el.scrollIntoView({ behavior: 'auto' });
}
