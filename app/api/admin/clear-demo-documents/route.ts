import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import { authOptions } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });
  }

  const { role } = session.user;
  if (role !== 'admin' && role !== 'menedzers') {
    return NextResponse.json({ error: 'Nav atļauts. Nepieciešama admin vai menedžera loma.' }, { status: 403 });
  }

  try {
    // Transakcija — vai viss, vai nekas
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const history = await tx.documentStatusHistory.deleteMany();
      const fields   = await tx.documentField.deleteMany();
      const docs     = await tx.document.deleteMany();
      return { deletedDocuments: docs.count, deletedFields: fields.count, deletedHistory: history.count };
    });

    return NextResponse.json({
      ok: true,
      ...result,
      message: `Notīrīti ${result.deletedDocuments} dokumenti, ${result.deletedFields} lauki, ${result.deletedHistory} statusa ieraksti.`,
    });
  } catch (err) {
    console.error('[POST /api/admin/clear-demo-documents]', err);
    return NextResponse.json({ error: 'Neizdevās notīrīt dokumentus. Lūdzu, mēģiniet vēlreiz.' }, { status: 500 });
  }
}
