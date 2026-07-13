import { NextResponse } from 'next/server';
import { getDashboards, saveDashboard } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { project } = await params;
    const dashboards = getDashboards(project);
    return NextResponse.json(dashboards);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { project } = await params;
    const body = await request.json();

    if (!body.name || !body.layout) {
      return NextResponse.json({ error: 'Missing name or layout' }, { status: 400 });
    }

    const result = saveDashboard(project, {
      name: body.name,
      layout: body.layout
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
