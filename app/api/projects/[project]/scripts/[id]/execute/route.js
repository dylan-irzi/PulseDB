import { NextResponse } from 'next/server';
import { getScript, addScriptLog, updateScriptLastExecuted } from '@/lib/db';
import { runScript } from '@/lib/scriptRunner';

export async function POST(request, { params }) {
  try {
    const { project, id } = await params;
    const scriptId = parseInt(id, 10);
    
    const script = getScript(project, scriptId);
    if (!script) {
      return NextResponse.json({ error: 'Script not found' }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const contextParams = body.contextParams || {};

    const result = await runScript(project, script.code, contextParams);
    
    // Log the execution to DB
    const logStatus = result.success ? 'SUCCESS' : 'FAILED';
    const logText = result.logs.join('\n');
    addScriptLog(project, scriptId, logStatus, logText);
    updateScriptLastExecuted(project, scriptId);
    
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
