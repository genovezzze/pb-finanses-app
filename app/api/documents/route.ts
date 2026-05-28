import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');
    const status = searchParams.get('status');

    const documents = await prisma.document.findMany({
      where: {
        ...(clientId ? { clientId } : {}),
        ...(status ? { status: status as never } : {}),
      },
      orderBy: { uploadedAt: 'desc' },
    });

    const mapped = documents.map((d) => ({
      id: d.id,
      fileName: d.fileName,
      clientId: d.clientId,
      clientName: d.clientName,
      documentType: d.documentType,
      direction: d.direction,
      documentNumber: d.documentNumber,
      date: d.date,
      supplier: d.supplier,
      receiver: d.receiver,
      regNumber: d.regNumber,
      vatNumber: d.vatNumber,
      amountWithoutVat: d.amountWithoutVat,
      vatAmount: d.vatAmount,
      totalAmount: d.totalAmount,
      currency: d.currency,
      status: d.status,
      assignedAccountantId: d.assignedAccountantId,
      assignedAccountantName: d.assignedAccountantName,
      uploadedAt: d.uploadedAt.toISOString(),
      notes: d.notes ?? undefined,
      fileUrl: d.fileUrl ?? null,
      fileStorageKey: d.fileStorageKey ?? null,
      fileType: d.fileType ?? null,
      fileSize: d.fileSize ?? null,
    }));

    return NextResponse.json(mapped);
  } catch (err) {
    console.error('[GET /api/documents]', err);
    return NextResponse.json({ error: 'Neizdevās ielādēt dokumentus' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const doc = await prisma.document.create({
      data: {
        fileName: body.fileName,
        clientId: body.clientId,
        clientName: body.clientName,
        documentType: body.documentType,
        direction: body.direction,
        documentNumber: body.documentNumber ?? '',
        date: body.date,
        supplier: body.supplier ?? '',
        receiver: body.receiver ?? '',
        regNumber: body.regNumber ?? '',
        vatNumber: body.vatNumber ?? '',
        amountWithoutVat: body.amountWithoutVat ?? 0,
        vatAmount: body.vatAmount ?? 0,
        totalAmount: body.totalAmount ?? 0,
        currency: body.currency ?? 'EUR',
        status: body.status ?? 'sanemts',
        assignedAccountantId: body.assignedAccountantId,
        assignedAccountantName: body.assignedAccountantName,
        notes: body.notes ?? null,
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
    }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/documents]', err);
    return NextResponse.json({ error: 'Neizdevās saglabāt dokumentu' }, { status: 500 });
  }
}
