import { aboutBlocks } from '../data/about';

export default function About() {
  return (
    <section id="about" className="section about">
      <h2 className="display huge section-title" data-reveal>Bio</h2>
      {aboutBlocks.map((b) => (
        <div key={b.id} className="about-block">
          <h3 className="about-lead" data-reveal>{b.title}</h3>
          <div>{b.paragraphs.map((p, i) => <p key={i} className={i === b.paragraphs.length - 1 ? 'about-close' : undefined} data-reveal>{p}</p>)}</div>
        </div>
      ))}
    </section>
  );
}
