import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status, changedById, changedByName, comment } = await req.json();

    const existing = await prisma.document.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });

    const [doc] = await prisma.$transaction([
      prisma.document.update({
        where: { id: params.id },
        data: { status },
      }),
      prisma.documentStatusHistory.create({
        data: {
          documentId: params.id,
          oldStatus: existing.status,
          newStatus: status,
          changedById,
          changedByName,
          comment: comment ?? null,
        },
      }),
    ]);

    return NextResponse.json({ id: doc.id, status: doc.status });
  } catch (err) {
    console.error('[PATCH /api/documents/[id]/status]', err);
    return NextResponse.json({ error: 'Neizdevās mainīt statusu' }, { status: 500 });
  }
}
