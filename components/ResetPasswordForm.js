'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { Brand } from './SiteHeader';

export default function ResetPasswordForm() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(null);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Arriving from the email link leaves the user signed in, ready to set a password.
  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => setSignedIn(Boolean(data.user)))
      .catch(() => setSignedIn(false));
  }, []);

  async function requestLink(event) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    const email = new FormData(event.currentTarget).get('email');
    try {
      const response = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'We couldn’t send that link.');
      setNotice(result.notice || 'Check your inbox for the reset link.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function setPassword(event) {
    event.preventDefault();
    setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    if (data.get('password') !== data.get('confirm')) {
      setError('Those two passwords don’t match.');
      setBusy(false);
      return;
    }
    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: data.get('password') }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'We couldn’t update your password.');
      setFinished(true);
      setTimeout(() => router.push('/jobs'), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-page">
    <section className="auth-art" aria-label="RAFA Associates">
      <div className="auth-art-content">
        <Brand light />
        <p className="eyebrow">Account recovery</p>
        <h1>Get back<br/>to <em>searching.</em></h1>
        <p>Set a new password and pick up where you left off. Your saved jobs stay put.</p>
      </div>
    </section>

    <section className="auth-panel-wrap">
      <div className="auth-mobile-brand"><Brand /></div>
      <div className="auth-panel">
        {finished
          ? <>
              <p className="eyebrow">All set</p>
              <h2>Password updated.</h2>
              <p className="auth-subtitle">Taking you to the jobs…</p>
              <p className="auth-message auth-success" role="status">You’re signed in with your new password.</p>
            </>
          : signedIn
            ? <>
                <p className="eyebrow">Set a new password</p>
                <h2>Choose a new password.</h2>
                <p className="auth-subtitle">At least 8 characters.</p>
                <form className="auth-form" onSubmit={setPassword}>
                  <label className="auth-field">
                    <span>New password</span>
                    <div>
                      <LockKeyhole size={17} aria-hidden="true"/>
                      <input name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={200} placeholder="At least 8 characters" required/>
                      <button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
                    </div>
                  </label>
                  <label className="auth-field">
                    <span>Confirm password</span>
                    <div><LockKeyhole size={17} aria-hidden="true"/><input name="confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={200} placeholder="Type it again" required/></div>
                  </label>
                  {error && <p className="auth-message auth-error" role="alert">{error}</p>}
                  <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save new password'} <ArrowRight size={17} aria-hidden="true"/></button>
                </form>
              </>
            : <>
                <p className="eyebrow">Reset password</p>
                <h2>Forgot your password?</h2>
                <p className="auth-subtitle">{notice ? 'The link expires in one hour.' : 'We’ll email a reset link to your address.'}</p>
                <form className="auth-form" onSubmit={requestLink}>
                  <label className="auth-field"><span>Email address</span><div><Mail size={17} aria-hidden="true"/><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></div></label>
                  {error && <p className="auth-message auth-error" role="alert">{error}</p>}
                  {notice && <p className="auth-message auth-success" role="status">{notice}</p>}
                  <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'} <ArrowRight size={17} aria-hidden="true"/></button>
                </form>
              </>}

        <p className="auth-switch">Remembered it? <Link href="/login">Log in</Link></p>
      </div>
    </section>
  </div>;
}
