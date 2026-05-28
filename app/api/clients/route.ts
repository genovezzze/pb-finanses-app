import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { documents: true } } },
    });

    return NextResponse.json(
      clients.map((c) => ({
        id: c.id,
        name: c.name,
        regNumber: c.regNumber,
        vatNumber: c.vatNumber,
        assignedAccountantId: c.assignedAccountantId,
        assignedAccountantName: c.assignedAccountantName,
        email: c.email ?? undefined,
        phone: c.phone ?? undefined,
        documentCount: c._count.documents,
      }))
    );
  } catch (err) {
    console.error('[GET /api/clients]', err);
    return NextResponse.json({ error: 'Neizdevās ielādēt klientus' }, { status: 500 });
  }
}
