import { NextResponse } from 'next/server';
import { getRecords, insertRecord, updateRecord, deleteRecord, getScripts } from '@/lib/db';
import { runScript } from '@/lib/scriptRunner';
import fs from 'fs';
import path from 'path';

/**
 * Check API key from settings file if API access is enabled.
 * Returns null if authorized, or a 401 NextResponse if not.
 */
function checkApiKey(request) {
  const settingsPath = path.join(process.cwd(), 'manager', '_pulsedb_settings.json');
  if (!fs.existsSync(settingsPath)) return null; // No settings = no API enforcement from external

  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
  if (!settings.apiEnabled) return null; // API not enabled, only internal access allowed

  // Internal app requests coming from the same origin are always allowed
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  const referer = request.headers.get('referer');
  if (referer && host && referer.includes(host)) return null;

  const apiKey = request.headers.get('x-api-key');
  if (!apiKey || apiKey !== settings.apiKey) {
    return NextResponse.json({ error: 'Unauthorized. Provide a valid x-api-key header.' }, { status: 401 });
  }
  return null;
}

export async function GET(request, { params }) {
  try {
    const { project, table } = await params;
    const auth = checkApiKey(request);
    if (auth) return auth;

    const { searchParams } = new URL(request.url);

    const queryOptions = {};
    const filterField = searchParams.get('filterField');
    const filterOp = searchParams.get('filterOp');
    const filterValue = searchParams.get('filterValue');
    if (filterField && filterOp && filterValue) {
      queryOptions.filter = { field: filterField, operator: filterOp, value: filterValue };
    }

    const sortField = searchParams.get('sortField');
    const sortDir = searchParams.get('sortDir');
    if (sortField) {
      queryOptions.sort = { field: sortField, direction: sortDir || 'ASC' };
    }

    const groupField = searchParams.get('groupField');
    if (groupField) {
      queryOptions.group = { field: groupField };
    }

    const records = getRecords(project, table, queryOptions);
    return NextResponse.json(records);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { project, table } = await params;
    const auth = checkApiKey(request);
    if (auth) return auth;

    const data = await request.json();
    const result = insertRecord(project, table, data);

    if (result.success && result.lastInsertRowid) {
      try {
        const scripts = getScripts(project);
        const onInsertScripts = scripts.filter(s => s.trigger_type === 'ON_INSERT' && s.target_table === table);
        
        const newRecord = { id: result.lastInsertRowid, ...data };
        
        // Execute each script sequentially to prevent concurrent sqlite lock issues
        for (const script of onInsertScripts) {
          await runScript(project, script.code, { newRecord });
        }
      } catch (scriptErr) {
        console.error('Error running ON_INSERT scripts:', scriptErr);
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { project, table } = await params;
    const auth = checkApiKey(request);
    if (auth) return auth;

    const { id, data } = await request.json();
    if (!id) return NextResponse.json({ error: 'ID is required for update' }, { status: 400 });
    const result = updateRecord(project, table, id, data);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { project, table } = await params;
    const auth = checkApiKey(request);
    if (auth) return auth;

    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: 'ID is required for delete' }, { status: 400 });
    const result = deleteRecord(project, table, id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
