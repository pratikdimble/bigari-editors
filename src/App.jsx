import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { startDive, reduced } from './utils/motion';
import { startActivity, whenOceanReady, markShown } from './utils/activity';
import Preloader from './sections/Preloader';
import Navbar from './sections/Navbar';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import About from './sections/About';
import Reviews from './sections/Reviews';
import Services from './sections/Services';
import Team from './sections/Team';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import Cursor from './sections/Cursor';
import SafeBoundary from './sections/SafeBoundary';
import Ocean from './three/Ocean';
import './styles/ocean.css';

const loadParticles = () => import('./three/Particles');
const Particles = lazy(loadParticles); // keeps Three.js out of the first paint

export default function App() {
  const [ready, setReady] = useState(false);   // preloader finished and handed over
  const [warm, setWarm] = useState(false);     // fonts + first WebGL frame are ready behind the loader
  const [diving, setDiving] = useState(false); // visitor has started scrolling -> mount particles
  const onDone = useCallback(() => setReady(true), []);

  useEffect(() => { window.scrollTo(0, 0); startActivity(); }, []);

  // The whole page mounts straight away, behind the opaque preloader, so fonts, layout, images and the
  // WebGL shader all get set up during the loader instead of right after it. The loader fades out as
  // soon as that is done (with a hard time cap), so there is no stutter when the site appears.
  useEffect(() => {
    let alive = true;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.all([fonts, whenOceanReady()]).then(() => { if (alive) setWarm(true); });
    const cap = setTimeout(() => alive && setWarm(true), 4000);
    return () => { alive = false; clearTimeout(cap); };
  }, []);

  // No scrolling behind the loader; released the moment it hands over (before the scroll triggers measure the page).
  useEffect(() => { document.documentElement.classList.toggle('is-loading', !ready); }, [ready]);

  useEffect(() => {
    if (!ready) return undefined;
    window.scrollTo(0, 0);  // always begin at the hero (the page was locked behind the loader, so this is invisible)
    markShown();            // starts the ocean's short ambient intro
    return startDive();     // scroll choreography (Lenis + GSAP)
  }, [ready]);

  // Particles (Three.js) are heavy, so they only mount on the first scroll. The code is fetched quietly
  // when the browser is idle just before, so that first scroll doesn't hitch.
  useEffect(() => {
    if (!ready || reduced()) return undefined;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;
    const h = idle(() => { loadParticles(); }, { timeout: 4000 });
    let raf;
    const onScroll = () => { setDiving(true); window.removeEventListener('scroll', onScroll); };
    if (window.scrollY > 4) raf = requestAnimationFrame(() => setDiving(true));
    else window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelIdle(h); cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, [ready]);

  return (
    <div className={`ocean ${ready ? 'is-ready' : 'is-loading'}`}>
      {!ready && <Preloader ready={warm} onDone={onDone} />}
      <SafeBoundary><Ocean /></SafeBoundary>
      {diving && <SafeBoundary><Suspense fallback={null}><Particles /></Suspense></SafeBoundary>}
      <Cursor />
      <Navbar />
      <main>
        <Hero />
        <Projects />
        <About />
        <Reviews />
        <Services />
        <Team />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
