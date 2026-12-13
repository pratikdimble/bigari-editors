import { contact, contactForm } from '../data/site';
import ContactForm from './ContactForm';

export default function Contact() {
  return (
    <section id="contact" className="section abyss">
      <h2 className="display huge section-title" data-reveal>Contact</h2>
      <a className="cta" data-reveal href={`mailto:${contact.email}?subject=Project%20enquiry`}>Start a project →</a>
      <div className="contact-grid" data-reveal>
        <p><strong>Email</strong><br /><a className="inline" href={`mailto:${contact.email}`}>{contact.email}</a></p>
        <p><strong>Phone</strong><br /><a className="inline" href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></p>
        <p><strong>Location</strong><br />{contact.address}<br />{contact.hours}</p>
      </div>
      {contactForm.endpoint && <div className="form-wrap" data-reveal><ContactForm /></div>}
    </section>
  );
}
