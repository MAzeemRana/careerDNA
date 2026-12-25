'use client';

import { useState } from 'react';
import { MapPin, Mail, Phone, Send } from 'lucide-react';

export default function ContactPage() {
  const [status, setStatus] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setStatus('');
    setOk(false);
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
          email: data.email,
          phone: data.phone,
          subject: data.subject,
          message: data.message,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'We couldn’t send your message.');
      setOk(true);
      setStatus('Message received. We’ll reply to the address you gave us.');
      form.reset();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="page-shell contact-page">
    <section className="page-hero contact-heading">
      <p className="eyebrow">WE’RE HERE TO HELP</p>
      <h1>Contact <em>Us</em></h1>
      <p>Questions about a listing, or feedback on the site? Send a note.</p>
    </section>

    <div className="contact-card">
      <aside className="contact-info">
        <p className="eyebrow">SAY HELLO</p>
        <h2>Contact<br/>Information</h2>
        <p>Something on your mind? We’d love to hear from you.</p>
        <div className="contact-detail"><Phone aria-hidden="true"/><span>+1 (012) 345 6789</span></div>
        <div className="contact-detail"><Mail aria-hidden="true"/><span>hello@rafa-associates.example</span></div>
        <div className="contact-detail"><MapPin aria-hidden="true"/><span>132 Dartmouth Street<br/>Boston, Massachusetts 02156</span></div>
        <div className="contact-orbit" aria-hidden="true"/>
      </aside>

      <form className="contact-form" onSubmit={submit}>
        <div className="form-grid">
          <label>First name<input name="firstName" required autoComplete="given-name" placeholder="Jane" maxLength={50}/></label>
          <label>Last name<input name="lastName" required autoComplete="family-name" placeholder="Doe" maxLength={50}/></label>
          <label>Email<input name="email" type="email" required autoComplete="email" placeholder="jane@example.com" maxLength={254}/></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+1 012 345 6789" maxLength={40}/></label>
        </div>
        <fieldset>
          <legend>Select subject</legend>
          <label><input type="radio" name="subject" value="General inquiry" defaultChecked/> General inquiry</label>
          <label><input type="radio" name="subject" value="Hiring team"/> Hiring team</label>
          <label><input type="radio" name="subject" value="Job seeker support"/> Job seeker support</label>
        </fieldset>
        <label className="wide-label">Message<textarea name="message" rows="4" required minLength={10} maxLength={4000} placeholder="Write your message…"/></label>
        <button className="button-dark" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message'} <Send size={16} aria-hidden="true"/></button>
        {status && <p className={`form-status${ok ? ' success' : ''}`} role={ok ? 'status' : 'alert'}>{status}</p>}
      </form>
    </div>
  </div>;
}
