import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../../lib/auth';
import { prisma } from '../../../../../lib/prisma';
import { canEditDocument } from '../../../../../lib/permissions';
import { logAudit } from '../../../../../lib/access';
import { UserRole } from '../../../../../types/types';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  try {
    const existing = await prisma.document.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });

    if (!canEditDocument(user, existing)) {
      return NextResponse.json({ error: 'Nav atļauts mainīt statusu' }, { status: 403 });
    }

    const { status, comment } = await req.json();

    const [doc] = await prisma.$transaction([
      prisma.document.update({ where: { id: params.id }, data: { status } }),
      prisma.documentStatusHistory.create({
        data: {
          documentId: params.id,
          oldStatus: existing.status,
          newStatus: status,
          changedById: session.user.id,
          changedByName: session.user.name,
          comment: comment ?? null,
        },
      }),
    ]);

    await logAudit(session.user.id, 'CHANGE_STATUS', 'document', params.id, `${existing.status} → ${status}`);

    return NextResponse.json({ id: doc.id, status: doc.status });
  } catch (err) {
    console.error('[PATCH /api/documents/[id]/status]', err);
    return NextResponse.json({ error: 'Neizdevās mainīt statusu' }, { status: 500 });
  }
}
