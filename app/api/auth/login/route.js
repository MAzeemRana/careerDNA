import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { createSession, normalizeEmail, sessionCookie, validEmail, verifyPassword } from '../../../../lib/auth';

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  const password = String(body?.password || '');
  if (!validEmail(email) || password.length < 1 || password.length > 200) return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 });
  const user = db.prepare('SELECT id, full_name, email, password_hash, password_salt FROM users WHERE email = ? COLLATE NOCASE').get(email);
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
  const session = createSession(user.id);
  const response = NextResponse.json({ ok: true, user: { fullName: user.full_name, email: user.email } });
  response.headers.set('Set-Cookie', sessionCookie(session.token, session.maxAge));
  return response;
}
