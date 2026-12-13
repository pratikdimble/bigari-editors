import { useState } from 'react';
import { contactForm } from '../data/site';

// Shown only when contactForm.endpoint is set in src/data/site.js (works with Formspree / Web3Forms).
export default function ContactForm() {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (data.botcheck) return; // honeypot: bots fill this hidden field
    setStatus('sending');
    try {
      const res = await fetch(contactForm.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...(contactForm.accessKey ? { access_key: contactForm.accessKey } : {}), name: data.name, email: data.email, message: data.message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      e.currentTarget.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <label><span>Name</span><input name="name" type="text" required autoComplete="name" /></label>
      <label><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
      <label className="wide"><span>Message</span><textarea name="message" rows="5" required /></label>
      <input name="botcheck" type="text" tabIndex="-1" autoComplete="off" className="hp" aria-hidden="true" />
      <div className="wide form-foot">
        <button type="submit" className="cta" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message →'}</button>
        <p role="status" className="form-msg">
          {status === 'sent' && 'Thank you — your message has been sent.'}
          {status === 'error' && 'Something went wrong. Please email us directly instead.'}
        </p>
      </div>
    </form>
  );
}
