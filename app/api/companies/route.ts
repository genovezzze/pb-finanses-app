import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  try {
    const companies = await prisma.company.findMany({ orderBy: { name: 'asc' } });
    return NextResponse.json(companies);
  } catch (err) {
    console.error('[GET /api/companies]', err);
    return NextResponse.json({ error: 'Neizdevās ielādēt uzņēmumus' }, { status: 500 });
  }
}
