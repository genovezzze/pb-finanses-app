/**
 * Seed ONLY demo documents (assumes users and clients already exist).
 * Run with: npm run seed:documents
 */
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../.env.local') });

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  console.log('Pārbauda lietotājus un klientus...');

  const users = await prisma.userProfile.findMany();
  const clients = await prisma.client.findMany();

  if (users.length === 0) {
    console.error('❌ Nav lietotāju! Vispirms palaidiet: npm run db:seed');
    process.exit(1);
  }
  if (clients.length === 0) {
    console.error('❌ Nav klientu! Vispirms palaidiet: npm run db:seed');
    process.exit(1);
  }

  const u3 = users.find((u) => u.email === 'liga@pbfinanses.lv') ?? users[0];
  const u4 = users.find((u) => u.email === 'agris@pbfinanses.lv') ?? users[0];

  const c1 = clients.find((c) => c.name.includes('Baltic Trade')) ?? clients[0];
  const c2 = clients.find((c) => c.name.includes('Nord Logistics')) ?? clients[1 % clients.length];
  const c3 = clients.find((c) => c.name.includes('Ventspils')) ?? clients[2 % clients.length];
  const c4 = clients.find((c) => c.name.includes('Green')) ?? clients[3 % clients.length];
  const c5 = clients.find((c) => c.name.includes('Amber')) ?? clients[4 % clients.length];

  console.log('Dzēš esošos dokumentus...');
  await prisma.documentStatusHistory.deleteMany();
  await prisma.documentField.deleteMany();
  await prisma.document.deleteMany();

  const docs = [
    {
      id: 'd1', fileName: 'rekings_BT_2024_001.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'RIM-2024-0115', date: '2024-01-15',
      supplier: 'SIA Rimi Latvia', receiver: c1.name,
      regNumber: c1.regNumber, vatNumber: c1.vatNumber,
      amountWithoutVat: 850, vatAmount: 178.50, totalAmount: 1028.50, currency: 'EUR',
      status: 'apstiprinats' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-16T09:00:00'),
    },
    {
      id: 'd2', fileName: 'rekings_BT_2024_002.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'rekins' as const,
      direction: 'debitors' as const, documentNumber: 'BT-INV-2024-002', date: '2024-01-20',
      supplier: c1.name, receiver: 'SIA Maxima Latvija',
      regNumber: c1.regNumber, vatNumber: c1.vatNumber,
      amountWithoutVat: 2400, vatAmount: 504, totalAmount: 2904, currency: 'EUR',
      status: 'gatavs_importam' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-21T10:30:00'),
    },
    {
      id: 'd3', fileName: 'rekings_NL_2024_001.pdf',
      clientId: c2.id, clientName: c2.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'CK-2024-0118', date: '2024-01-18',
      supplier: 'SIA Circle K Latvia', receiver: c2.name,
      regNumber: c2.regNumber, vatNumber: c2.vatNumber,
      amountWithoutVat: 1200, vatAmount: 252, totalAmount: 1452, currency: 'EUR',
      status: 'iespejams_duplikats' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-19T14:00:00'),
    },
    {
      id: 'd4', fileName: 'rekings_NL_2024_001_kopija.pdf',
      clientId: c2.id, clientName: c2.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'CK-2024-0118', date: '2024-01-18',
      supplier: 'SIA Circle K Latvia', receiver: c2.name,
      regNumber: c2.regNumber, vatNumber: c2.vatNumber,
      amountWithoutVat: 1200, vatAmount: 252, totalAmount: 1452, currency: 'EUR',
      status: 'iespejams_duplikats' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-01-19T15:30:00'),
    },
    {
      id: 'd5', fileName: 'rekings_VS_2024_001.pdf',
      clientId: c3.id, clientName: c3.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'LMT-2024-0122', date: '2024-01-22',
      supplier: 'SIA LMT', receiver: c3.name,
      regNumber: c3.regNumber, vatNumber: c3.vatNumber,
      amountWithoutVat: 450, vatAmount: 94.50, totalAmount: 544.50, currency: 'EUR',
      status: 'atpazits' as const,
      assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-23T08:00:00'),
    },
    {
      id: 'd6', fileName: 'dok_neskaidrs_2024.jpg',
      clientId: c3.id, clientName: c3.name, documentType: 'cits' as const,
      direction: 'kreditors' as const, documentNumber: '', date: '2024-01-25',
      supplier: '', receiver: '', regNumber: '', vatNumber: '',
      amountWithoutVat: 0, vatAmount: 0, totalAmount: 0, currency: 'EUR',
      status: 'neskaidrs' as const,
      assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-26T11:00:00'),
      notes: 'Dokuments nav lasāms, iespējams skenēts ar zemu izšķirtspēju.',
    },
    {
      id: 'd7', fileName: 'rekings_GO_2024_001.pdf',
      clientId: c4.id, clientName: c4.name, documentType: 'rekins' as const,
      direction: 'debitors' as const, documentNumber: 'GO-INV-2024-001', date: '2024-01-28',
      supplier: c4.name, receiver: 'SIA Latvijas Gāze',
      regNumber: c4.regNumber, vatNumber: c4.vatNumber,
      amountWithoutVat: 3200, vatAmount: 672, totalAmount: 3872, currency: 'EUR',
      status: 'sanemts' as const,
      assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-29T09:30:00'),
    },
    {
      id: 'd8', fileName: 'kreditrekings_GO_2024_001.pdf',
      clientId: c4.id, clientName: c4.name, documentType: 'kreditrekins' as const,
      direction: 'debitors' as const, documentNumber: 'GO-KR-2024-001', date: '2024-01-30',
      supplier: c4.name, receiver: 'SIA Latvijas Gāze',
      regNumber: c4.regNumber, vatNumber: c4.vatNumber,
      amountWithoutVat: -500, vatAmount: -105, totalAmount: -605, currency: 'EUR',
      status: 'sanemts' as const,
      assignedAccountantId: u4.id, assignedAccountantName: u4.name,
      uploadedAt: new Date('2024-01-31T10:00:00'),
    },
    {
      id: 'd9', fileName: 'rekings_AG_2024_001.pdf',
      clientId: c5.id, clientName: c5.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'DHL-2024-0201', date: '2024-02-01',
      supplier: 'SIA DHL Latvia', receiver: c5.name,
      regNumber: c5.regNumber, vatNumber: c5.vatNumber,
      amountWithoutVat: 780, vatAmount: 163.80, totalAmount: 943.80, currency: 'EUR',
      status: 'gatavs_importam' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-02T09:00:00'),
    },
    {
      id: 'd10', fileName: 'rekings_BT_2024_003.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'rekins' as const,
      direction: 'kreditors' as const, documentNumber: 'ELK-2024-0205', date: '2024-02-05',
      supplier: 'SIA Elko Group', receiver: c1.name,
      regNumber: c1.regNumber, vatNumber: c1.vatNumber,
      amountWithoutVat: 5600, vatAmount: 1176, totalAmount: 6776, currency: 'EUR',
      status: 'atpazits' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-06T11:00:00'),
    },
    {
      id: 'd11', fileName: 'rekings_NL_INV_2024_015.pdf',
      clientId: c2.id, clientName: c2.name, documentType: 'rekins' as const,
      direction: 'debitors' as const, documentNumber: 'NL-INV-2024-015', date: '2024-02-08',
      supplier: c2.name, receiver: 'SIA Latship',
      regNumber: c2.regNumber, vatNumber: c2.vatNumber,
      amountWithoutVat: 4200, vatAmount: 882, totalAmount: 5082, currency: 'EUR',
      status: 'sanemts' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-09T08:30:00'),
    },
    {
      id: 'd12', fileName: 'pavadzime_BT_2024_001.pdf',
      clientId: c1.id, clientName: c1.name, documentType: 'pavadzime' as const,
      direction: 'kreditors' as const, documentNumber: 'LP-PZ-2024-0210', date: '2024-02-10',
      supplier: 'SIA Latvijas Pasts', receiver: c1.name,
      regNumber: c1.regNumber, vatNumber: c1.vatNumber,
      amountWithoutVat: 125, vatAmount: 26.25, totalAmount: 151.25, currency: 'EUR',
      status: 'noraidits' as const,
      assignedAccountantId: u3.id, assignedAccountantName: u3.name,
      uploadedAt: new Date('2024-02-11T09:00:00'),
      notes: 'Noraidīts — nepareizs klienta norēķinu konts.',
    },
  ];

  for (const doc of docs) {
    await prisma.document.create({ data: doc });
  }

  console.log(`✓ Pievienoti ${docs.length} demo dokumenti`);
  console.log('  Lietotāji, klienti un uzņēmumi netika skarti.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
