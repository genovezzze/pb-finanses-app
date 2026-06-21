import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import bcrypt from 'bcryptjs';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });
  const myRole = session.user.role;
  if (myRole !== 'admin' && myRole !== 'menedzers') {
    return NextResponse.json({ error: 'Nav atļauts' }, { status: 403 });
  }

  // Managers can only edit darbinieks accounts
  if (myRole === 'menedzers') {
    const target = await prisma.userProfile.findUnique({ where: { id: params.id } });
    if (!target) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });
    if (target.role !== 'darbinieks') {
      return NextResponse.json({ error: 'Menedžers var rediģēt tikai darbinieku kontus' }, { status: 403 });
    }
  }

  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.name) data.name = body.name;
    if (body.email) data.email = body.email;
    if (body.password) data.password = await bcrypt.hash(body.password, 10);
    // Only admin can change roles
    if (body.role && myRole === 'admin') data.role = body.role;

    const user = await prisma.userProfile.update({ where: { id: params.id }, data });
    return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    console.error('[PATCH /api/users/[id]]', err);
    return NextResponse.json({ error: 'Neizdevās atjaunināt lietotāju' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });
  const myRole = session.user.role;
  if (myRole !== 'admin' && myRole !== 'menedzers') {
    return NextResponse.json({ error: 'Nav atļauts' }, { status: 403 });
  }
  if (session.user.id === params.id) {
    return NextResponse.json({ error: 'Nevar dzēst sevi' }, { status: 400 });
  }

  // Managers can only delete darbinieks accounts
  if (myRole === 'menedzers') {
    const target = await prisma.userProfile.findUnique({ where: { id: params.id } });
    if (!target) return NextResponse.json({ error: 'Nav atrasts' }, { status: 404 });
    if (target.role !== 'darbinieks') {
      return NextResponse.json({ error: 'Menedžers var dzēst tikai darbinieku kontus' }, { status: 403 });
    }
  }

  try {
    const docCount = await prisma.document.count({ where: { assignedAccountantId: params.id } });
    if (docCount > 0) {
      return NextResponse.json({
        error: `Nevar dzēst — darbiniekam ir ${docCount} piesaistīti dokumenti. Vispirms pārsaistiet dokumentus.`,
      }, { status: 409 });
    }

    await prisma.documentStatusHistory.deleteMany({ where: { changedById: params.id } });
    await prisma.securityAuditLog.deleteMany({ where: { userId: params.id } });
    await prisma.userProfile.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/users/[id]]', err);
    return NextResponse.json({ error: 'Neizdevās dzēst lietotāju' }, { status: 500 });
  }
}
