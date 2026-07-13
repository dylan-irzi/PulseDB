import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const settingsPath = path.join(process.cwd(), 'manager', '_pulsedb_settings.json');

export async function GET() {
  if (!fs.existsSync(settingsPath)) {
    return NextResponse.json({ apiEnabled: false, apiKey: '' });
  }
  const data = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
  return NextResponse.json(data);
}

export async function POST(request) {
  const body = await request.json();
  const existing = fs.existsSync(settingsPath)
    ? JSON.parse(fs.readFileSync(settingsPath, 'utf-8'))
    : {};
  const updated = { ...existing, ...body };
  const managerDir = path.join(process.cwd(), 'manager');
  if (!fs.existsSync(managerDir)) fs.mkdirSync(managerDir, { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(updated, null, 2));
  return NextResponse.json({ success: true });
}
