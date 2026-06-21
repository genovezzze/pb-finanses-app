import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { Pool } from '@neondatabase/serverless';
import { config } from 'dotenv';
import { resolve } from 'path';
import bcrypt from 'bcryptjs';

config({ path: resolve(__dirname, '../.env.local') });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function hash(plain: string) {
  return bcrypt.hash(plain, 10);
}

async function main() {
  console.log('Sākam sēklas datus...');

  await prisma.documentStatusHistory.deleteMany();
  await prisma.documentField.deleteMany();
  await prisma.document.deleteMany();
  // unlink clients from users before deleting
  await prisma.userProfile.updateMany({ data: { clientProfileId: null } });
  await prisma.client.deleteMany();
  await prisma.company.deleteMany();
  await prisma.userProfile.deleteMany();

  // Users
  await prisma.userProfile.create({
    data: {
      id: 'u1', name: 'Administrators', role: 'admin',
      email: 'admin@pbfinanses.lv', password: await hash('Parole123!'),
    },
  });
  await prisma.userProfile.create({
    data: {
      id: 'u2', name: 'Agnese Pastare', role: 'menedzers',
      email: 'agnese@pbfinanses.lv', password: await hash('Parole123!'),
    },
  });
  const u3 = await prisma.userProfile.create({
    data: {
      id: 'u3', name: 'Līga Bērziņa', role: 'darbinieks',
      email: 'liga@pbfinanses.lv', password: await hash('Parole123!'),
    },
  });
  const u4 = await prisma.userProfile.create({
    data: {
      id: 'u4', name: 'Agris Kalniņš', role: 'darbinieks',
      email: 'agris@pbfinanses.lv', password: await hash('Parole123!'),
    },
  });

  // Clients
  const c1 = await prisma.client.create({
    data: {
      id: 'c1', name: 'SIA Baltic Trade', regNumber: '40003123456',
      vatNumber: 'LV40003123456', assignedAccountantId: u3.id,
      assignedAccountantName: u3.name, email: 'info@baltictrade.lv', phone: '+371 67 123 456',
    },
  });
  const c2 = await prisma.client.create({
    data: {
      id: 'c2', name: 'SIA Nord Logistics', regNumber: '40003234567',
      vatNumber: 'LV40003234567', assignedAccountantId: u3.id,
      assignedAccountantName: u3.name, email: 'info@nordlogistics.lv', phone: '+371 67 234 567',
    },
  });
  const c3 = await prisma.client.create({
    data: {
      id: 'c3', name: 'SIA Ventspils Services', regNumber: '40003345678',
      vatNumber: 'LV40003345678', assignedAccountantId: u4.id,
      assignedAccountantName: u4.name, email: 'info@ventspilsservices.lv', phone: '+371 67 345 678',
    },
  });
  const c4 = await prisma.client.create({
    data: {
      id: 'c4', name: 'SIA Green Office', regNumber: '40003456789',
      vatNumber: 'LV40003456789', assignedAccountantId: u4.id,
      assignedAccountantName: u4.name, email: 'info@greenoffice.lv', phone: '+371 67 456 789',
    },
  });
  const c5 = await prisma.client.create({
    data: {
      id: 'c5', name: 'SIA Amber Group', regNumber: '40003567890',
      vatNumber: 'LV40003567890', assignedAccountantId: u3.id,
      assignedAccountantName: u3.name, email: 'info@ambergroup.lv', phone: '+371 67 567 890',
    },
  });

  // Klients users — linked to specific clients
  await prisma.userProfile.create({
    data: {
      id: 'u5', name: 'Baltic Trade Klients', role: 'klients',
      email: 'klients@baltictrade.lv', password: await hash('Parole123!'),
      clientProfileId: c1.id,
    },
  });
  await prisma.userProfile.create({
    data: {
      id: 'u6', name: 'Nord Logistics Klients', role: 'klients',
      email: 'klients@nordlogistics.lv', password: await hash('Parole123!'),
      clientProfileId: c2.id,
    },
  });

  // Companies
  await prisma.company.createMany({
    data: [
      { name: 'SIA Rimi Latvia', regNumber: '40003074571', vatNumber: 'LV40003074571' },
      { name: 'SIA Circle K Latvia', regNumber: '40003007239', vatNumber: 'LV40003007239' },
      { name: 'SIA LMT', regNumber: '40003012949', vatNumber: 'LV40003012949' },
      { name: 'SIA Maxima Latvija', regNumber: '40003520643', vatNumber: 'LV40003520643' },
      { name: 'SIA Elko Group', regNumber: '40003027825', vatNumber: 'LV40003027825' },
      { name: 'SIA DHL Latvia', regNumber: '40003011865', vatNumber: 'LV40003011865' },
      { name: 'SIA Latvijas Gāze', regNumber: '40003000642', vatNumber: 'LV40003000642' },
      { name: 'SIA Latvijas Pasts', regNumber: '40003052790', vatNumber: 'LV40003052790' },
      { name: 'SIA Latship', regNumber: '40003078765', vatNumber: 'LV40003078765' },
    ],
  });

  // Documents
  const docs = [
    {
      id: 'd1', fileName: 'rekings_BT_2024_001.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'RIM-2024-0115', date: '2024-01-15',
      supplier: 'SIA Rimi Latvia', receiver: 'SIA Baltic Trade',
      regNumber: '40003123456', vatNumber: 'LV40003123456',
      amountWithoutVat: 850, vatAmount: 178.50, totalAmount: 1028.50, currency: 'EUR',
      status: 'apstiprinats' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-16T09:00:00'),
    },
    {
      id: 'd2', fileName: 'rekings_BT_2024_002.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'rekins' as const,
      direction: 'debitors' as const, documentNumber: 'BT-INV-2024-002', date: '2024-01-20',
      supplier: 'SIA Baltic Trade', receiver: 'SIA Maxima Latvija',
      regNumber: '40003123456', vatNumber: 'LV40003123456',
      amountWithoutVat: 2400, vatAmount: 504, totalAmount: 2904, currency: 'EUR',
      status: 'gatavs_importam' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-21T10:30:00'),
    },
    {
      id: 'd3', fileName: 'rekings_NL_2024_001.pdf',
      clientId: c2.id, clientName: c2.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'CK-2024-0118', date: '2024-01-18',
      supplier: 'SIA Circle K Latvia', receiver: 'SIA Nord Logistics',
      regNumber: '40003234567', vatNumber: 'LV40003234567',
      amountWithoutVat: 1200, vatAmount: 252, totalAmount: 1452, currency: 'EUR',
      status: 'iespejams_duplikats' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-19T14:00:00'),
    },
    {
      id: 'd4', fileName: 'rekings_NL_2024_001_kopija.pdf',
      clientId: c2.id, clientName: c2.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'CK-2024-0118', date: '2024-01-18',
      supplier: 'SIA Circle K Latvia', receiver: 'SIA Nord Logistics',
      regNumber: '40003234567', vatNumber: 'LV40003234567',
      amountWithoutVat: 1200, vatAmount: 252, totalAmount: 1452, currency: 'EUR',
      status: 'iespejams_duplikats' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-19T15:30:00'),
    },
    {
      id: 'd5', fileName: 'rekings_VS_2024_001.pdf',
      clientId: c3.id, clientName: c3.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'LMT-2024-0122', date: '2024-01-22',
      supplier: 'SIA LMT', receiver: 'SIA Ventspils Services',
      regNumber: '40003345678', vatNumber: 'LV40003345678',
      amountWithoutVat: 450, vatAmount: 94.50, totalAmount: 544.50, currency: 'EUR',
      status: 'atpazits' as const, assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-23T08:00:00'),
    },
    {
      id: 'd6', fileName: 'dok_neskaidrs_2024.jpg',
      clientId: c3.id, clientName: c3.name, documentType: 'cits' as const,
      direction: 'kreditors' as const, documentNumber: '', date: '2024-01-25',
      supplier: '', receiver: '', regNumber: '', vatNumber: '',
      amountWithoutVat: 0, vatAmount: 0, totalAmount: 0, currency: 'EUR',
      status: 'neskaidrs' as const, assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-26T11:00:00'),
      notes: 'Dokuments nav lasāms, iespējams skenēts ar zemu izšķirtspēju.',
    },
    {
      id: 'd7', fileName: 'rekings_GO_2024_001.pdf',
      clientId: c4.id, clientName: c4.name, documentType: 'rekins' as const,
      direction: 'debitors' as const, documentNumber: 'GO-INV-2024-001', date: '2024-01-28',
      supplier: 'SIA Green Office', receiver: 'SIA Latvijas Gāze',
      regNumber: '40003456789', vatNumber: 'LV40003456789',
      amountWithoutVat: 3200, vatAmount: 672, totalAmount: 3872, currency: 'EUR',
      status: 'sanemts' as const, assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-29T09:30:00'),
    },
    {
      id: 'd8', fileName: 'kreditrekings_GO_2024_001.pdf',
      clientId: c4.id, clientName: c4.name, documentType: 'kreditrekins' as const,
      direction: 'debitors' as const, documentNumber: 'GO-KR-2024-001', date: '2024-01-30',
      supplier: 'SIA Green Office', receiver: 'SIA Latvijas Gāze',
      regNumber: '40003456789', vatNumber: 'LV40003456789',
      amountWithoutVat: -500, vatAmount: -105, totalAmount: -605, currency: 'EUR',
      status: 'sanemts' as const, assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-31T10:00:00'),
    },
    {
      id: 'd9', fileName: 'rekings_AG_2024_001.pdf',
      clientId: c5.id, clientName: c5.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'DHL-2024-0201', date: '2024-02-01',
      supplier: 'SIA DHL Latvia', receiver: 'SIA Amber Group',
      regNumber: '40003567890', vatNumber: 'LV40003567890',
      amountWithoutVat: 780, vatAmount: 163.80, totalAmount: 943.80, currency: 'EUR',
      status: 'gatavs_importam' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-02T09:00:00'),
    },
    {
      id: 'd10', fileName: 'rekings_BT_2024_003.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'ELK-2024-0205', date: '2024-02-05',
      supplier: 'SIA Elko Group', receiver: 'SIA Baltic Trade',
      regNumber: '40003123456', vatNumber: 'LV40003123456',
      amountWithoutVat: 5600, vatAmount: 1176, totalAmount: 6776, currency: 'EUR',
      status: 'atpazits' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-06T11:00:00'),
    },
    {
      id: 'd11', fileName: 'rekings_NL_INV_2024_015.pdf',
      clientId: c2.id, clientName: c2.name, documentType: 'rekins' as const,
      direction: 'debitors' as const, documentNumber: 'NL-INV-2024-015', date: '2024-02-08',
      supplier: 'SIA Nord Logistics', receiver: 'SIA Latship',
      regNumber: '40003234567', vatNumber: 'LV40003234567',
      amountWithoutVat: 4200, vatAmount: 882, totalAmount: 5082, currency: 'EUR',
      status: 'sanemts' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-09T08:30:00'),
    },
    {
      id: 'd12', fileName: 'pavadzime_BT_2024_001.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'pavadzime' as const,
      direction: 'kreditors' as const, documentNumber: 'LP-PZ-2024-0210', date: '2024-02-10',
      supplier: 'SIA Latvijas Pasts', receiver: 'SIA Baltic Trade',
      regNumber: '40003123456', vatNumber: 'LV40003123456',
      amountWithoutVat: 125, vatAmount: 26.25, totalAmount: 151.25, currency: 'EUR',
      status: 'noraidits' as const, assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-11T09:00:00'),
      notes: 'Noraidīts — nepareizs klienta norēķinu konts.',
    },
  ];

  for (const doc of docs) {
    await prisma.document.create({ data: doc });
  }

  await pool.end();
  console.log(`✓ Izveidoti: 6 lietotāji, 5 klienti, 9 uzņēmumi, ${docs.length} dokumenti`);
  console.log('');
  console.log('Pieteikšanās dati:');
  console.log('  admin@pbfinanses.lv          / Parole123!  (admin)');
  console.log('  agnese@pbfinanses.lv         / Parole123!  (menedzers/vadītāja)');
  console.log('  liga@pbfinanses.lv           / Parole123!  (darbinieks)');
  console.log('  agris@pbfinanses.lv          / Parole123!  (darbinieks)');
  console.log('  klients@baltictrade.lv       / Parole123!  (klients → SIA Baltic Trade)');
  console.log('  klients@nordlogistics.lv     / Parole123!  (klients → SIA Nord Logistics)');
}

main().catch((e) => { console.error(e); process.exit(1); });
