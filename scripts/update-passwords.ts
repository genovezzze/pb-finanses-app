import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../.env.local') });

import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import bcrypt from 'bcryptjs';

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const hashed = await bcrypt.hash('Parole123!', 10);
  const result = await prisma.userProfile.updateMany({ data: { password: hashed } });
  console.log(`✓ Atjauninātas paroles: ${result.count} lietotājiem → Parole123!`);
}

main().catch(console.error).finally(() => process.exit(0));
