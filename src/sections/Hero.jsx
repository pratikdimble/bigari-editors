import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { brand, showreelUrl } from '../data/site';
import { goTo } from '../utils/motion';

export default function Hero() {
  const [reel, setReel] = useState(false);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setReel(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <section id="top" className="hero">
      {/* Sky, sun and sea are rendered by the WebGL ocean behind the page (three/Ocean.jsx);
          only the submersion bubbles live here. */}
      <div className="hero-scene" aria-hidden="true">
        <div className="burst">{Array.from({ length: 16 }).map((_, i) => <span key={i} style={{ '--i': i, '--s': 0.6 + ((i * 37) % 10) / 10 }} />)}</div>
      </div>
      <div className="hero-copy">
        <h1 className="hero-title">{brand}</h1>
        <p className="hero-tag">Crafting stories below the surface.</p>
        <div className="hero-actions">
          <button className="link" data-cursor="Explore" onClick={() => goTo('projects')}>Explore work ↓</button>
          <button className="link" data-cursor="Play" onClick={() => setReel(true)}>Play showreel</button>
        </div>
      </div>
      {reel && createPortal(
        <div className="modal" role="dialog" aria-modal="true" aria-label={`${brand} showreel`} onClick={() => setReel(false)}>
          <button className="link modal-x" autoFocus onClick={() => setReel(false)}>Close</button>
          <div className="modal-frame is-reel" onClick={(e) => e.stopPropagation()}>
            <iframe src={`${showreelUrl.replace(/\/?$/, '/')}embed/`} title={`${brand} showreel`} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          </div>
          <a className="link reel-open" href={showreelUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Open on Instagram ↗</a>
        </div>,
        document.body,
      )}
    </section>
  );
}
