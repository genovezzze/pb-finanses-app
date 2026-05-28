import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  try {
    const companies = await prisma.company.findMany({ orderBy: { name: 'asc' } });
    return NextResponse.json(companies);
  } catch (err) {
    console.error('[GET /api/companies]', err);
    return NextResponse.json({ error: 'Neizdevās ielādēt uzņēmumus' }, { status: 500 });
  }
}
