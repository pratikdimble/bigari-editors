import { teamMembers } from '../data/team';

const Member = ({ m }) => (
  <li data-reveal>
    <div className="team-img">
      {m.src && (
        <img src={m.src} alt={m.name} loading="lazy" decoding="async" draggable={false}
          style={{ objectPosition: m.position || '50% 25%' }} />
      )}
    </div>
    <h3>{m.name}</h3>
    <p>{m.role}</p>
  </li>
);

// Featured member(s) (the Founder) sit centered on top; everyone else is an aligned grid below.
export default function Team() {
  const lead = teamMembers.filter((m) => m.featured);
  const rest = teamMembers.filter((m) => !m.featured);
  return (
    <section id="team" className="section">
      <h2 className="display section-title" data-reveal>The Team</h2>
      {lead.length > 0 && <ul className="team team-lead">{lead.map((m) => <Member key={m.id} m={m} />)}</ul>}
      <ul className="team team-rest">{rest.map((m) => <Member key={m.id} m={m} />)}</ul>
    </section>
  );
}
