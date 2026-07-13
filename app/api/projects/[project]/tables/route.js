import { NextResponse } from 'next/server';
import { getTables, createTable } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { project } = await params;
    const tables = getTables(project);
    return NextResponse.json(tables);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { project } = await params;
    const { tableName, columns } = await request.json();
    if (!tableName) return NextResponse.json({ error: 'Table name is required' }, { status: 400 });
    const result = createTable(project, tableName, columns);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
