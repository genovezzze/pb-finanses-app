import { UserRole } from '../types/types';

export type SessionUser = { id: string; role: UserRole };

type DocAccess = { clientId: string; assignedAccountantId: string };

export function hasRole(user: SessionUser, ...roles: UserRole[]): boolean {
  return (roles as string[]).includes(user.role);
}

export function canViewDocument(
  user: SessionUser,
  doc: DocAccess,
  allowedClientIds: string[] | null
): boolean {
  if (hasRole(user, 'admin', 'menedzers')) return true;
  if (hasRole(user, 'darbinieks')) return doc.assignedAccountantId === user.id;
  if (hasRole(user, 'klients'))
    return allowedClientIds !== null && allowedClientIds.includes(doc.clientId);
  return false;
}

export function canEditDocument(user: SessionUser, doc: DocAccess): boolean {
  if (hasRole(user, 'admin', 'menedzers')) return true;
  if (hasRole(user, 'darbinieks')) return doc.assignedAccountantId === user.id;
  return false;
}

export function canUpload(user: SessionUser): boolean {
  return hasRole(user, 'admin', 'menedzers', 'darbinieks');
}

export function canViewExport(user: SessionUser): boolean {
  return hasRole(user, 'admin', 'menedzers', 'darbinieks');
}

export function canViewClients(user: SessionUser): boolean {
  return hasRole(user, 'admin', 'menedzers', 'darbinieks');
}

export function canManageUsers(user: SessionUser): boolean {
  return hasRole(user, 'admin', 'menedzers');
}

export function canClearTestData(user: SessionUser): boolean {
  return hasRole(user, 'admin', 'menedzers');
}

export function canChangeDocumentAccountant(user: SessionUser): boolean {
  return hasRole(user, 'admin', 'menedzers');
}
