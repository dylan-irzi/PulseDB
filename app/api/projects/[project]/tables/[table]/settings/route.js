import { NextResponse } from 'next/server';
import { resetAutoIncrement } from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { project, table } = await params;
    const { action } = await request.json();
    
    if (action === 'reset_id') {
      const result = resetAutoIncrement(project, table);
      return NextResponse.json(result);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
