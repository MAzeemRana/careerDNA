import { NextResponse } from 'next/server';
import { listSavedJobIds } from '../../../../lib/data/saved';
import { currentUser } from '../../../../lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ user: null, savedIds: [] });
    return NextResponse.json({ user, savedIds: await listSavedJobIds(user.id) });
  } catch (error) {
    console.error('Session lookup failed:', error);
    return NextResponse.json({ user: null, savedIds: [] });
  }
}
