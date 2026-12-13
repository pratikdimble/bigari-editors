import { reviews } from '../data/reviews';

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

// Not listed in the navbar (see data/site.js `nav`) - it only appears on the page, below Bio.
export default function Reviews() {
  return (
    <section id="reviews" className="section">
      <h2 className="display section-title" data-reveal>Client Reviews</h2>
      <p className="muted" data-reveal>Reviews reflect the trust and excellence our clients experience.</p>
      <ul className="reviews">
        {reviews.map((r) => {
          const rating = Math.max(1, Math.min(5, r.rating ?? 5));
          return (
            <li key={r.id} className="review-card" data-reveal>
              <div className="review-avatar" aria-hidden="true">
                {r.image ? <img src={r.image} alt="" loading="lazy" draggable={false} /> : <span>{initials(r.name)}</span>}
              </div>
              <div className="review-body">
                <div className="review-head">
                  <strong className="review-name">{r.name}</strong>
                  <span className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>
                    {'★'.repeat(rating)}<i>{'★'.repeat(5 - rating)}</i>
                  </span>
                </div>
                <p className="review-text">{r.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
