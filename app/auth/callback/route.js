import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../lib/supabase/server';
import { hasSupabase } from '../../../lib/config';

// Where Supabase sends people after they click an email confirmation link.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next');
  const target = next && next.startsWith('/') ? next : '/jobs';

  if (!hasSupabase()) return NextResponse.redirect(`${origin}${target}`);

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/login?error=confirmation_failed`);
  }

  return NextResponse.redirect(`${origin}${target}`);
}
