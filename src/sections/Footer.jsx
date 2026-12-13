import { Mail, Phone, MapPin } from 'lucide-react';
import { brand, brandName, contact, socials, nav } from '../data/site';
import { logo, logoSrc } from '../data/logo';

const stroke = { viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' };
const icons = {
  instagram: (
    <svg {...stroke}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.4" cy="6.6" r=".7" fill="currentColor" stroke="none" /></svg>
  ),
  linkedin: (
    <svg {...stroke}><rect x="3" y="3" width="18" height="18" rx="3.5" /><path d="M8 11v5.5M8 7.9v.1M12 16.5V11m0 2.4c0-1.4 1-2.4 2.3-2.4s1.9.9 1.9 2.4v3.1" /></svg>
  ),
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          {logoSrc && <img className="footer-logo" src={logoSrc} alt={logo.alt} draggable={false} style={{ '--logo-h-f': `${logo.heightFooter}px` }} />}
          <strong>{brandName}</strong>
          <p>Crafting stories below the surface.</p>
        </div>
        <div>
          <span className="foot-label">Explore</span>
          <nav className="footer-links" aria-label="Footer">
            {nav.map(([l, id]) => <a key={id} href={`#${id}`}>{l}</a>)}
          </nav>
        </div>
        <div>
          <span className="foot-label">Contact</span>
          <div className="footer-contact">
            <a className="fc-row" href={`mailto:${contact.email}`}><Mail size={16} aria-hidden="true" /><span className="inline">{contact.email}</span></a>
            <a className="fc-row" href={`tel:${contact.phone.replace(/\s/g, '')}`}><Phone size={16} aria-hidden="true" /><span className="inline">{contact.phone}</span></a>
            <div className="fc-row"><MapPin size={16} aria-hidden="true" /><span>{contact.address}</span></div>
          </div>
        </div>
        <div>
          <span className="foot-label">Follow</span>
          <nav className="footer-social" aria-label="Social">
            {socials.map((s) => (
              <a key={s.label} className="fc-row fs-row" href={s.href} target="_blank" rel="noreferrer">
                {icons[s.label.toLowerCase()]}<span>{s.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        <small>© {new Date().getFullYear()} {brand}. All rights reserved.</small>
      </div>
    </footer>
  );
}
