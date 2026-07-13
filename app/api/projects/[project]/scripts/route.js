import { NextResponse } from 'next/server';
import { getScripts, saveScript } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { project } = await params;
    const scripts = getScripts(project);
    return NextResponse.json(scripts);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { project } = await params;
    const body = await request.json();
    
    if (!body.name || !body.trigger_type || !body.code) {
      return NextResponse.json({ error: 'Missing required fields (name, trigger_type, code)' }, { status: 400 });
    }

    const result = saveScript(project, {
      name: body.name,
      trigger_type: body.trigger_type,
      target_table: body.target_table || null,
      code: body.code
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
