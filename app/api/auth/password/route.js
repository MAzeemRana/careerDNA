import { NextResponse } from 'next/server';
import { hasSupabase } from '../../../../lib/config';
import { currentUser } from '../../../../lib/session';
import { getSupabaseServer } from '../../../../lib/supabase/server';

export async function POST(request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Your reset link has expired. Request a new one.' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const password = String(body?.password || '');
  if (password.length < 8 || password.length > 200) {
    return NextResponse.json({ error: 'Choose a password between 8 and 200 characters.' }, { status: 400 });
  }

  if (!hasSupabase()) {
    return NextResponse.json({ error: 'Changing a password needs Supabase auth. This account is stored locally.' }, { status: 400 });
  }

  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error('Password update failed:', error);
    return NextResponse.json({ error: 'We couldn’t update your password right now.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
