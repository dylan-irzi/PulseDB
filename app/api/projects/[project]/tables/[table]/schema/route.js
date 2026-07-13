import { NextResponse } from 'next/server';
import { getColumns, addColumn, alterColumnType, setColumnMeta } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { project, table } = await params;
    const columns = getColumns(project, table);
    return NextResponse.json(columns);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { project, table } = await params;
    const { action, columnName, columnType, newType, advancedConfig } = await request.json();
    
    if (action === 'add') {
      const result = addColumn(project, table, columnName, columnType, advancedConfig);
      return NextResponse.json(result);
    } else if (action === 'alter') {
      const result = alterColumnType(project, table, columnName, newType);
      return NextResponse.json(result);
    } else if (action === 'set_meta') {
      setColumnMeta(project, table, columnName, advancedConfig);
      return NextResponse.json({ success: true });
    } else if (action === 'drop') {
      const { dropColumn } = require('@/lib/db');
      const result = dropColumn(project, table, columnName);
      return NextResponse.json(result);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
