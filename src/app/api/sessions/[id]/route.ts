import { NextResponse } from 'next/server';
import { getSessionActivity } from '@/lib/openclaw';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const activity = await getSessionActivity(id);
    return NextResponse.json(activity);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch session activity' }, { status: 500 });
  }
}
