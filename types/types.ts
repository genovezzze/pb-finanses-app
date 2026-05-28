export type DocumentStatus =
  | 'sanemts'
  | 'atpazits'
  | 'neskaidrs'
  | 'iespejams_duplikats'
  | 'gatavs_importam'
  | 'apstiprinats'
  | 'noraidits';

export type DocumentType =
  | 'rekins'
  | 'kreditrekins'
  | 'pavadzime'
  | 'ligums'
  | 'cits';

export type DocumentDirection = 'debitors' | 'kreditors';

export type UserRole = 'admin' | 'menedzers' | 'darbinieks' | 'klients';

export interface PBDocument {
  id: string;
  fileName: string;
  fileUrl?: string | null;
  fileStorageKey?: string | null;
  fileType?: string | null;
  fileSize?: number | null;
  clientId: string;
  clientName: string;
  documentType: DocumentType;
  direction: DocumentDirection;
  documentNumber: string;
  date: string;
  supplier: string;
  receiver: string;
  regNumber: string;
  vatNumber: string;
  amountWithoutVat: number;
  vatAmount: number;
  totalAmount: number;
  currency: string;
  status: DocumentStatus;
  assignedAccountantId: string;
  assignedAccountantName: string;
  uploadedAt: string;
  notes?: string;
}

export interface Client {
  id: string;
  name: string;
  regNumber: string;
  vatNumber: string;
  assignedAccountantId: string;
  assignedAccountantName: string;
  documentCount: number;
  email?: string;
  phone?: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export const STATUS_LABELS: Record<DocumentStatus, string> = {
  sanemts: 'Saņemts',
  atpazits: 'Atpazīts',
  neskaidrs: 'Neskaidrs',
  iespejams_duplikats: 'Iespējams dublikāts',
  gatavs_importam: 'Gatavs importam',
  apstiprinats: 'Apstiprināts',
  noraidits: 'Noraidīts',
};

export const DOCTYPE_LABELS: Record<DocumentType, string> = {
  rekins: 'Rēķins',
  kreditrekins: 'Kredītrēķins',
  pavadzime: 'Pavadzīme',
  ligums: 'Līgums',
  cits: 'Cits',
};

export const DIRECTION_LABELS: Record<DocumentDirection, string> = {
  debitors: 'Debitoru rēķins',
  kreditors: 'Kreditoru rēķins',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrators',
  menedzers: 'Menedžers',
  darbinieks: 'Darbinieks',
  klients: 'Klients',
};
