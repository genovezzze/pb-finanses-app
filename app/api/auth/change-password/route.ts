import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const { currentPassword, newPassword } = await req.json();

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Visi lauki ir obligāti' }, { status: 400 });
  }
  if (newPassword.length < 6) {
    return NextResponse.json({ error: 'Jaunajai parolei jābūt vismaz 6 simboliem' }, { status: 400 });
  }

  const user = await prisma.userProfile.findUnique({ where: { id: session.user.id } });
  if (!user) return NextResponse.json({ error: 'Lietotājs nav atrasts' }, { status: 404 });

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return NextResponse.json({ error: 'Pašreizējā parole ir nepareiza' }, { status: 400 });

  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.userProfile.update({ where: { id: user.id }, data: { password: hashed } });

  return NextResponse.json({ ok: true });
}
