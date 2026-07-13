import { NextResponse } from 'next/server';
import { saveDashboard, deleteDashboard } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { project, id } = await params;
    const dashboardId = parseInt(id, 10);
    const body = await request.json();

    if (!body.name || !body.layout) {
      return NextResponse.json({ error: 'Missing name or layout' }, { status: 400 });
    }

    const result = saveDashboard(project, {
      id: dashboardId,
      name: body.name,
      layout: body.layout
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { project, id } = await params;
    const dashboardId = parseInt(id, 10);
    const result = deleteDashboard(project, dashboardId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
