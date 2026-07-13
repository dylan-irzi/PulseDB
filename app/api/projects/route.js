import { NextResponse } from 'next/server';
import { getProjects, createProject } from '@/lib/db';
import { startScheduler } from '@/lib/scheduler';

export async function GET() {
  try {
    startScheduler();
    const projects = getProjects();
    return NextResponse.json(projects);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name } = await request.json();
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    const result = createProject(name);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
