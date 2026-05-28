import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import { getAllowedClientIds, logAudit } from '../../../../lib/access';
import { canViewDocument, canEditDocument, canChangeDocumentAccountant } from '../../../../lib/permissions';
import { UserRole } from '../../../../types/types';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  try {
    const doc = await prisma.document.findUnique({ where: { id: params.id } });
    if (!doc) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });

    const allowedClientIds = await getAllowedClientIds(user);
    if (!canViewDocument(user, doc, allowedClientIds)) {
      return NextResponse.json({ error: 'Nav piekļuves' }, { status: 403 });
    }

    return NextResponse.json({
      id: doc.id,
      fileName: doc.fileName,
      clientId: doc.clientId,
      clientName: doc.clientName,
      documentType: doc.documentType,
      direction: doc.direction,
      documentNumber: doc.documentNumber,
      date: doc.date,
      supplier: doc.supplier,
      receiver: doc.receiver,
      regNumber: doc.regNumber,
      vatNumber: doc.vatNumber,
      amountWithoutVat: doc.amountWithoutVat,
      vatAmount: doc.vatAmount,
      totalAmount: doc.totalAmount,
      currency: doc.currency,
      status: doc.status,
      assignedAccountantId: doc.assignedAccountantId,
      assignedAccountantName: doc.assignedAccountantName,
      uploadedAt: doc.uploadedAt.toISOString(),
      notes: doc.notes ?? undefined,
      fileUrl: (doc as { fileUrl?: string | null }).fileUrl ?? null,
      fileStorageKey: (doc as { fileStorageKey?: string | null }).fileStorageKey ?? null,
      fileType: (doc as { fileType?: string | null }).fileType ?? null,
      fileSize: (doc as { fileSize?: number | null }).fileSize ?? null,
    });
  } catch (err) {
    console.error('[GET /api/documents/[id]]', err);
    return NextResponse.json({ error: 'Servera kļūda' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  try {
    const doc = await prisma.document.findUnique({ where: { id: params.id } });
    if (!doc) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });

    if (!canEditDocument(user, doc)) {
      return NextResponse.json({ error: 'Nav atļauts rediģēt šo dokumentu' }, { status: 403 });
    }

    const body = await req.json();

    // Only admin/menedzers can reassign accountant
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: Record<string, any> = {};
    if (body.status !== undefined) updateData.status = body.status;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.documentNumber !== undefined) updateData.documentNumber = body.documentNumber;
    if (body.supplier !== undefined) updateData.supplier = body.supplier;
    if (body.receiver !== undefined) updateData.receiver = body.receiver;
    if (body.amountWithoutVat !== undefined) updateData.amountWithoutVat = body.amountWithoutVat;
    if (body.vatAmount !== undefined) updateData.vatAmount = body.vatAmount;
    if (body.totalAmount !== undefined) updateData.totalAmount = body.totalAmount;

    if (
      (body.assignedAccountantId !== undefined || body.assignedAccountantName !== undefined) &&
      !canChangeDocumentAccountant(user)
    ) {
      return NextResponse.json({ error: 'Nav atļauts mainīt grāmatvedi' }, { status: 403 });
    }
    if (body.assignedAccountantId !== undefined) updateData.assignedAccountantId = body.assignedAccountantId;
    if (body.assignedAccountantName !== undefined) updateData.assignedAccountantName = body.assignedAccountantName;

    const updated = await prisma.document.update({ where: { id: params.id }, data: updateData });

    await logAudit(session.user.id, 'UPDATE_DOCUMENT', 'document', params.id, JSON.stringify(Object.keys(updateData)));

    return NextResponse.json({
      id: updated.id,
      fileName: updated.fileName,
      clientId: updated.clientId,
      clientName: updated.clientName,
      documentType: updated.documentType,
      direction: updated.direction,
      documentNumber: updated.documentNumber,
      date: updated.date,
      supplier: updated.supplier,
      receiver: updated.receiver,
      regNumber: updated.regNumber,
      vatNumber: updated.vatNumber,
      amountWithoutVat: updated.amountWithoutVat,
      vatAmount: updated.vatAmount,
      totalAmount: updated.totalAmount,
      currency: updated.currency,
      status: updated.status,
      assignedAccountantId: updated.assignedAccountantId,
      assignedAccountantName: updated.assignedAccountantName,
      uploadedAt: updated.uploadedAt.toISOString(),
      notes: updated.notes ?? undefined,
    });
  } catch (err) {
    console.error('[PATCH /api/documents/[id]]', err);
    return NextResponse.json({ error: 'Neizdevās atjaunināt dokumentu' }, { status: 500 });
  }
}
