import { prisma } from './prisma';
import { SessionUser, hasRole } from './permissions';

export async function getAllowedClientIds(user: SessionUser): Promise<string[] | null> {
  if (hasRole(user, 'admin', 'menedzers')) return null;

  if (hasRole(user, 'darbinieks')) {
    const rows = await prisma.client.findMany({
      where: { assignedAccountantId: user.id },
      select: { id: true },
    });
    return rows.map((r) => r.id);
  }

  if (hasRole(user, 'klients')) {
    const profile = await prisma.userProfile.findUnique({
      where: { id: user.id },
      select: { clientProfileId: true },
    });
    return profile?.clientProfileId ? [profile.clientProfileId] : [];
  }

  return [];
}

export async function logAudit(
  userId: string,
  action: string,
  resource: string,
  resourceId?: string,
  details?: string
): Promise<void> {
  try {
    await prisma.securityAuditLog.create({
      data: { userId, action, resource, resourceId: resourceId ?? null, details: details ?? null },
    });
  } catch {
    // audit log failures must not break the main request
  }
}
