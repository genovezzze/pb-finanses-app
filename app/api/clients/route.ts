import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';
import { getAllowedClientIds } from '../../../lib/access';
import { UserRole } from '../../../types/types';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  try {
    const allowedClientIds = await getAllowedClientIds(user);

    const clients = await prisma.client.findMany({
      where: allowedClientIds !== null ? { id: { in: allowedClientIds } } : undefined,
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
