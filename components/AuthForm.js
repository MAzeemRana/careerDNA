'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Brand } from './SiteHeader';

export default function AuthForm({ mode = 'login' }) {
  const signup = mode === 'signup';
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // The auth callback redirects here with a reason when confirmation fails.
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get('error');
    if (reason === 'confirmation_failed') setError('That confirmation link has expired. Try signing up again or request a reset.');
    else if (reason === 'missing_code') setError('That link was incomplete. Open the newest one from your inbox.');
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch(`/api/auth/${signup ? 'signup' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'We couldn’t complete that request. Please try again.');

      if (result.needsConfirmation) {
        setNotice(result.notice || 'Check your email for a confirmation link.');
        return;
      }
      setNotice(signup ? 'Your account is ready. Taking you to the jobs…' : 'You’re signed in. Taking you to the jobs…');
      window.setTimeout(() => { router.push('/jobs'); router.refresh(); }, 650);
    } catch (err) {
      setError(err.message || 'Unable to connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-page">
    <section className="auth-art" aria-label="RAFA Associates careers">
      <div className="auth-art-content">
        <Brand light />
        <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
        <h1>{signup ? <>Make room<br/>for what’s <em>next.</em></> : <>Find the work<br/>that feels like <em>you.</em></>}</h1>
        <p>{signup ? 'Create a free account to save roles and make your next move with confidence.' : 'A more thoughtful way to discover opportunities built around your skills and ambitions.'}</p>
        <div className="auth-art-mark" aria-hidden="true"><svg viewBox="0 0 180 180"><path d="M30 14c0 46 120 106 120 152M150 14c0 46-120 106-120 152M50 36h80M36 70h108M36 108h108M50 144h80" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round"/></svg></div>
        <span className="auth-art-caption">CAREERS, IN YOUR DNA <i/> FIND YOUR FIT</span>
      </div>
    </section>

    <section className="auth-panel-wrap">
      <div className="auth-mobile-brand"><Brand /></div>
      <div className="auth-panel">
        <p className="eyebrow">{signup ? 'START YOUR NEXT CHAPTER' : 'WELCOME BACK'}</p>
        <h2>{signup ? 'Create your account' : 'Good to see you again.'}</h2>
        <p className="auth-subtitle">{signup ? 'A few details and you’re on your way.' : 'Sign in to pick up where you left off.'}</p>
        <div className="auth-tabs" role="group" aria-label="Account access">
          <Link className={!signup ? 'selected' : ''} aria-current={!signup ? 'page' : undefined} href="/login">Log in</Link>
          <Link className={signup ? 'selected' : ''} aria-current={signup ? 'page' : undefined} href="/signup">Sign up</Link>
        </div>
        <form className="auth-form" onSubmit={submit} noValidate={false}>
          {signup && <label className="auth-field"><span>Full name</span><div><UserRound size={17} aria-hidden="true"/><input name="fullName" type="text" autoComplete="name" placeholder="Your name" minLength={2} maxLength={100} required/></div></label>}
          <label className="auth-field"><span>Email address</span><div><Mail size={17} aria-hidden="true"/><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></div></label>
          <label className="auth-field"><span>Password</span><div><LockKeyhole size={17} aria-hidden="true"/><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} placeholder={signup ? 'At least 8 characters' : 'Enter your password'} minLength={signup ? 8 : 1} maxLength={200} required/><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          {!signup && <Link className="auth-forgot" href="/reset-password">Forgot your password?</Link>}
          {error && <p className="auth-message auth-error" role="alert">{error}</p>}
          {notice && <p className="auth-message auth-success" role="status">{notice}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'} <ArrowRight size={17} aria-hidden="true"/></button>
        </form>
        <p className="auth-switch">{signup ? 'Already have an account?' : 'New to RAFA Associates?'} <Link href={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create an account'}</Link></p>
        <p className="auth-terms">This is a portfolio project. Accounts are stored locally and email addresses are never sent anywhere.</p>
      </div>
    </section>
  </div>;
}
