import { Fragment, memo, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { instagramProjects } from '../data/instagram';
import { projectRows } from '../data/projectRows';
import ScrollRow from './ScrollRow';

const CameraGlyph = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="4" />
    <circle cx="12" cy="12" r="3.2" />
    <circle cx="17.1" cy="8.3" r="0.55" fill="currentColor" stroke="none" />
  </svg>
);

const PlayGlyph = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
);

// Instagram Reel card: 9:16, opens the real reel in a new tab once a URL exists, otherwise inert.
// If a thumbnail can't load (e.g. YouTube has no maxres image), swap once to the fallback.
const swapOnError = (fallback) => (e) => {
  const img = e.currentTarget;
  if (fallback && img.src !== new URL(fallback, window.location.href).href && !img.dataset.fb) {
    img.dataset.fb = '1';
    img.src = fallback;
  }
};

const ReelCard = memo(function ReelCard({ item }) {
  const linked = Boolean(item.url);
  const Tag = linked ? 'a' : 'div';
  const linkProps = linked ? { href: item.url, target: '_blank', rel: 'noreferrer' } : { tabIndex: 0 };
  return (
    <Tag className={`reel-card${item.shape === 'landscape' ? ' is-landscape' : ''}`} role="listitem" data-cursor={linked ? 'View' : undefined} {...linkProps}>
      <img src={item.thumbnail} alt={item.title} loading="lazy" decoding="async" draggable={false} onError={swapOnError(item.fallback)} />
      <span className="media-top"><CameraGlyph /></span>
      <span className="media-play"><PlayGlyph /></span>
      <span className="media-meta"><b>{item.title}</b></span>
    </Tag>
  );
});

// YouTube card: 16:9, thumbnail only until clicked — the embed loads solely inside the modal.
const YoutubeCard = memo(function YoutubeCard({ item, onOpen }) {
  const playable = Boolean(item.videoId);
  if (!playable) {
    return (
      <div className="yt-card is-empty" role="listitem">
        <PlayGlyph />
        <span>Video coming soon</span>
      </div>
    );
  }
  return (
    <button type="button" className="yt-card" role="listitem" data-cursor="Play" onClick={() => onOpen(item.videoId)}>
      <img src={item.thumbnail} alt={item.alt || item.title} loading="lazy" decoding="async" draggable={false} referrerPolicy="no-referrer" onError={swapOnError(item.fallback)} />
      <span className="media-play"><PlayGlyph /></span>
      {item.title && <span className="media-meta"><b>{item.title}</b></span>}
    </button>
  );
});

export default function Projects() {
  const [openVideo, setOpenVideo] = useState(null);
  useEffect(() => {
    if (!openVideo) return undefined;
    const k = (e) => { if (e.key === 'Escape') setOpenVideo(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [openVideo]);

  return (
    <section id="projects" className="section">
      <h2 className="display section-title" data-reveal>Projects</h2>
      <p className="muted" data-reveal>Selected work / creative projects</p>

      <div className="projects-sub" data-reveal>
        <h3>Instagram</h3>
        <p className="muted">Selected reels &amp; social work</p>
      </div>
      <ScrollRow ariaLabel="Instagram reels" className="is-reels">
        {instagramProjects.map((item) => (
          <ReelCard key={item.id} item={item} />
        ))}
      </ScrollRow>

      {projectRows.map((row) => (
        <Fragment key={row.key}>
          <div className="projects-sub" data-reveal>
            <h3>{row.title}</h3>
            <p className="muted">{row.subtitle}</p>
          </div>
          <ScrollRow ariaLabel={row.title}>
            {row.videos.map((item) => (
              <YoutubeCard key={item.id} item={item} onOpen={setOpenVideo} />
            ))}
          </ScrollRow>
        </Fragment>
      ))}

      {openVideo && createPortal(
        <div className="modal" role="dialog" aria-modal="true" aria-label="Film" onClick={() => setOpenVideo(null)}>
          <button type="button" className="link modal-x" autoFocus onClick={() => setOpenVideo(null)}>Close</button>
          <div className="modal-frame" onClick={(e) => e.stopPropagation()}>
            <iframe
              src={`https://www.youtube.com/embed/${openVideo}?autoplay=1`}
              title="Film"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
