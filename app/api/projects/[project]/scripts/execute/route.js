import { NextResponse } from 'next/server';
import { runScript } from '@/lib/scriptRunner';

export async function POST(request, { params }) {
  try {
    const { project } = await params;
    
    const body = await request.json().catch(() => ({}));
    if (!body.code) {
      return NextResponse.json({ error: 'No code provided' }, { status: 400 });
    }

    const contextParams = body.contextParams || {};
    const result = await runScript(project, body.code, contextParams);
    
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
