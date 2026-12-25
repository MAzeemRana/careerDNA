import { cookies } from 'next/headers';
import { hasSupabase } from './config';
import { getSupabaseServer } from './supabase/server';
import * as local from './auth';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export class AuthError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const SUPABASE_MESSAGES = [
  [/invalid login credentials/i, 'Email or password is incorrect.'],
  [/email not confirmed/i, 'Check your inbox to confirm your email before signing in.'],
  [/user already registered/i, 'An account with that email already exists. Try logging in instead.'],
  [/password should be at least/i, 'Choose a password between 8 and 200 characters.'],
  [/rate limit|too many requests/i, 'Too many attempts. Wait a minute and try again.'],
];

function authMessage(error) {
  const raw = error?.message || '';
  for (const [pattern, message] of SUPABASE_MESSAGES) if (pattern.test(raw)) return message;
  return 'We couldn’t complete that request. Please try again.';
}

export async function currentUser() {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;
    return {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.user_metadata?.full_name || '',
    };
  }
  const store = await cookies();
  return local.readSession(store.get(local.SESSION_COOKIE)?.value);
}

export async function signIn({ email, password }) {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new AuthError(401, authMessage(error));
    return { user: { id: data.user.id, email: data.user.email, fullName: data.user.user_metadata?.full_name || '' } };
  }

  const user = (await import('./db')).default
    .prepare('SELECT id, full_name, email, password_hash, password_salt FROM users WHERE email = ? COLLATE NOCASE')
    .get(email);
  if (!user || !local.verifyPassword(password, user.password_salt, user.password_hash)) {
    throw new AuthError(401, 'Email or password is incorrect.');
  }
  const session = local.createSession(user.id);
  const store = await cookies();
  store.set(local.SESSION_COOKIE, session.token, { ...COOKIE_OPTIONS, maxAge: session.maxAge });
  return { user: { id: user.id, email: user.email, fullName: user.full_name } };
}

export async function signUp({ fullName, email, password }) {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw new AuthError(400, authMessage(error));
    // Email confirmation enabled: the account exists but there is no session yet.
    if (!data.session) return { needsConfirmation: true, email };
    return { user: { id: data.user.id, email, fullName } };
  }

  const db = (await import('./db')).default;
  const { salt, hash } = local.hashPassword(password);
  let created;
  try {
    created = db
      .prepare('INSERT INTO users (full_name, email, password_hash, password_salt) VALUES (?, ?, ?, ?)')
      .run(fullName, email, hash, salt);
  } catch (error) {
    if (String(error?.code || '').startsWith('SQLITE_CONSTRAINT')) {
      throw new AuthError(409, 'An account with that email already exists. Try logging in instead.');
    }
    throw error;
  }
  const session = local.createSession(Number(created.lastInsertRowid));
  const store = await cookies();
  store.set(local.SESSION_COOKIE, session.token, { ...COOKIE_OPTIONS, maxAge: session.maxAge });
  return { user: { id: Number(created.lastInsertRowid), email, fullName } };
}

export async function signOut() {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    if (supabase) await supabase.auth.signOut();
    return;
  }
  const store = await cookies();
  const token = store.get(local.SESSION_COOKIE)?.value;
  local.destroySession(token);
  store.delete(local.SESSION_COOKIE);
}
