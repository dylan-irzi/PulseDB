import { NextResponse } from 'next/server';
import { getScriptLogs } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { project, id } = await params;
    const scriptId = parseInt(id, 10);
    const logs = getScriptLogs(project, scriptId);
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
