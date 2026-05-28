import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';
import { hasRole } from '../../../lib/permissions';
import { UserRole } from '../../../types/types';
import bcrypt from 'bcryptjs';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  // klients cannot see the user list
  if (hasRole(user, 'klients')) {
    return NextResponse.json({ error: 'Nav atļauts' }, { status: 403 });
  }

  try {
    const users = await prisma.userProfile.findMany({ orderBy: { name: 'asc' } });
    return NextResponse.json(
      users.map((u) => ({ id: u.id, name: u.name, role: u.role, email: u.email }))
    );
  } catch (err) {
    console.error('[GET /api/users]', err);
    return NextResponse.json({ error: 'Neizdevās ielādēt lietotājus' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });

  const user = { id: session.user.id, role: session.user.role as UserRole };

  if (!hasRole(user, 'admin', 'menedzers')) {
    return NextResponse.json({ error: 'Nav atļauts' }, { status: 403 });
  }

  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'Visi lauki ir obligāti' }, { status: 400 });
    }

    // Managers can only create darbinieks accounts
    if (user.role === 'menedzers' && role !== 'darbinieks') {
      return NextResponse.json({ error: 'Menedžers var veidot tikai darbinieku kontus' }, { status: 403 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const created = await prisma.userProfile.create({
      data: { name, email, password: hashed, role },
    });

    return NextResponse.json(
      { id: created.id, name: created.name, email: created.email, role: created.role },
      { status: 201 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Unique constraint') || msg.includes('unique')) {
      return NextResponse.json({ error: 'Šāds e-pasts jau eksistē' }, { status: 409 });
    }
    console.error('[POST /api/users]', err);
    return NextResponse.json({ error: 'Neizdevās izveidot lietotāju' }, { status: 500 });
  }
}
