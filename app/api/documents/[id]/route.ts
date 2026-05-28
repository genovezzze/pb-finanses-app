import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const doc = await prisma.document.findUnique({ where: { id: params.id } });
    if (!doc) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });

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
  try {
    const body = await req.json();

    const doc = await prisma.document.update({
      where: { id: params.id },
      data: {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        ...(body.documentNumber !== undefined ? { documentNumber: body.documentNumber } : {}),
        ...(body.supplier !== undefined ? { supplier: body.supplier } : {}),
        ...(body.receiver !== undefined ? { receiver: body.receiver } : {}),
        ...(body.amountWithoutVat !== undefined ? { amountWithoutVat: body.amountWithoutVat } : {}),
        ...(body.vatAmount !== undefined ? { vatAmount: body.vatAmount } : {}),
        ...(body.totalAmount !== undefined ? { totalAmount: body.totalAmount } : {}),
      },
    });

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
    });
  } catch (err) {
    console.error('[PATCH /api/documents/[id]]', err);
    return NextResponse.json({ error: 'Neizdevās atjaunināt dokumentu' }, { status: 500 });
  }
}
