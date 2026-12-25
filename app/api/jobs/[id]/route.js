import { NextResponse } from 'next/server';
import { getJob } from '../../../../lib/data/jobs';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { id } = await params;
  try {
    const job = await getJob(id);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    return NextResponse.json({ job });
  } catch (error) {
    console.error('Job lookup failed:', error);
    return NextResponse.json({ error: 'We couldn’t load that job right now.' }, { status: 500 });
  }
}
