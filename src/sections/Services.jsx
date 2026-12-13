import { serviceList } from '../data/services';

export default function Services() {
  return (
    <section id="services" className="section">
      <span className="eyebrow" data-reveal>What we do</span>
      <h2 className="display section-title" data-reveal>Services</h2>
      <ul className="service-grid">
        {serviceList.map((s) => (
          <li key={s.n} className="service-card" data-reveal>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
