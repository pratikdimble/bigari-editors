import { useEffect, useState } from 'react';
import { nav } from '../data/site';
import { logo, logoSrc } from '../data/logo';
import { goTo } from '../utils/motion';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = open ? 'hidden' : '';
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  const go = (id) => (e) => { e.preventDefault(); setOpen(false); setTimeout(() => goTo(id), open ? 350 : 0); };
  const closeOnBackdrop = (e) => { if (e.target === e.currentTarget) setOpen(false); };
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a href="#top" className="nav-brand" aria-label={logo.alt} onClick={go('top')}>
        <img src={logoSrc} alt={logo.alt} draggable={false} style={{ '--logo-h': `${logo.height}px`, '--logo-h-m': `${logo.heightMobile}px` }} />
      </a>
      <nav aria-label="Primary" className="nav-links">
        {nav.map(([l, id]) => <a key={id} href={`#${id}`} onClick={go(id)}>{l}</a>)}
      </nav>
      <button className="nav-toggle" aria-expanded={open} aria-controls="sheet" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <span className={`burger ${open ? 'open' : ''}`}><i /><i /><i /></span>
      </button>
      <div id="sheet" className={`sheet ${open ? 'open' : ''}`} aria-hidden={!open} onClick={closeOnBackdrop}>
        {nav.map(([l, id], i) => (
          <a key={id} href={`#${id}`} tabIndex={open ? 0 : -1} style={{ '--i': i }} onClick={go(id)}>{l}</a>
        ))}
      </div>
    </header>
  );
}
