import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import { getAllowedClientIds, logAudit } from '../../../../lib/access';
import { canViewExport } from '../../../../lib/permissions';
import { UserRole } from '../../../../types/types';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  if (!canViewExport(user)) {
    return NextResponse.json({ error: 'Nav atļauts' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const clientIdParam = searchParams.get('clientId');
    const accountantIdParam = searchParams.get('accountantId');

    const allowedClientIds = await getAllowedClientIds(user);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {
      status: { in: ['gatavs_importam', 'apstiprinats'] },
    };

    if (allowedClientIds !== null) {
      where.clientId = { in: allowedClientIds };
    }
    if (user.role === 'darbinieks') {
      where.assignedAccountantId = user.id;
    }
    if (clientIdParam) {
      if (allowedClientIds !== null && !allowedClientIds.includes(clientIdParam)) {
        return NextResponse.json({ versija: '1.0', eksporta_datums: new Date().toISOString(), dokumenti_skaits: 0, dokumenti: [] });
      }
      where.clientId = clientIdParam;
    }
    if (accountantIdParam) {
      where.assignedAccountantId = accountantIdParam;
    }

    const documents = await prisma.document.findMany({ where, orderBy: { date: 'asc' } });

    await logAudit(session.user.id, 'EXPORT_JUMIS', 'documents', undefined, `count:${documents.length}`);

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
