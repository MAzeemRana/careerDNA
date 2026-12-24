import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { createSession, hashPassword, normalizeEmail, sessionCookie, validEmail } from '../../../../lib/auth';

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const fullName = String(body?.fullName || '').trim();
  const email = normalizeEmail(body?.email);
  const password = String(body?.password || '');
  if (fullName.length < 2 || fullName.length > 100) return NextResponse.json({ error: 'Enter your name (2–100 characters).' }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  if (password.length < 8 || password.length > 200) return NextResponse.json({ error: 'Choose a password between 8 and 200 characters.' }, { status: 400 });

  const { salt, hash } = hashPassword(password);
  try {
    const created = db.prepare('INSERT INTO users (full_name, email, password_hash, password_salt) VALUES (?, ?, ?, ?)').run(fullName, email, hash, salt);
    const session = createSession(Number(created.lastInsertRowid));
    const response = NextResponse.json({ ok: true, user: { fullName, email } }, { status: 201 });
    response.headers.set('Set-Cookie', sessionCookie(session.token, session.maxAge));
    return response;
  } catch (error) {
    if (String(error?.code || '').startsWith('SQLITE_CONSTRAINT')) return NextResponse.json({ error: 'An account with that email already exists. Try logging in instead.' }, { status: 409 });
    console.error('Signup failed:', error);
    return NextResponse.json({ error: 'We couldn’t create your account right now.' }, { status: 500 });
  }
}
