import { NextResponse } from 'next/server';
import { getScript, saveScript, deleteScript } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { project, id } = await params;
    const scriptId = parseInt(id, 10);
    const script = getScript(project, scriptId);
    if (!script) {
      return NextResponse.json({ error: 'Script not found' }, { status: 404 });
    }
    return NextResponse.json(script);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { project, id } = await params;
    const scriptId = parseInt(id, 10);
    const body = await request.json();

    if (!body.name || !body.trigger_type || !body.code) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = saveScript(project, {
      id: scriptId,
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

export async function DELETE(request, { params }) {
  try {
    const { project, id } = await params;
    const scriptId = parseInt(id, 10);
    const result = deleteScript(project, scriptId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
