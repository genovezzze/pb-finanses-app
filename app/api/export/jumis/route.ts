import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');
    const accountantId = searchParams.get('accountantId');

    const documents = await prisma.document.findMany({
      where: {
        ...(clientId ? { clientId } : {}),
        ...(accountantId ? { assignedAccountantId: accountantId } : {}),
        status: { in: ['gatavs_importam', 'apstiprinats'] },
      },
      orderBy: { date: 'asc' },
    });

    const jumis = {
      versija: '1.0',
      eksporta_datums: new Date().toISOString(),
      dokumenti_skaits: documents.length,
      dokumenti: documents.map((d) => ({
        id: d.id,
        faila_nosaukums: d.fileName,
        klients: d.clientName,
        dokumenta_veids: d.documentType,
        virziens: d.direction,
        dokumenta_numurs: d.documentNumber,
        datums: d.date,
        piegadatājs: d.supplier,
        sanemejs: d.receiver,
        reg_nr: d.regNumber,
        pvn_nr: d.vatNumber,
        summa_bez_pvn: d.amountWithoutVat,
        pvn_summa: d.vatAmount,
        kopeja_summa: d.totalAmount,
        valuta: d.currency,
        statuss: d.status,
      })),
    };

    return NextResponse.json(jumis);
  } catch (err) {
    console.error('[GET /api/export/jumis]', err);
    return NextResponse.json({ error: 'Eksporta kļūda' }, { status: 500 });
  }
}
