import { S3Client } from '@aws-sdk/client-s3';

let s3Instance: S3Client | null = null;

export function isS3Configured(): boolean {
  return !!(
    process.env.S3_ENDPOINT &&
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY &&
    process.env.S3_PUBLIC_URL
  );
}

export function getS3ConfigError(): string | null {
  if (!process.env.S3_ENDPOINT) return 'S3_ENDPOINT nav konfigurēts .env failā. Skatiet STORAGE.md.';
  if (!process.env.S3_BUCKET) return 'S3_BUCKET nav konfigurēts .env failā. Skatiet STORAGE.md.';
  if (!process.env.S3_ACCESS_KEY_ID) return 'S3_ACCESS_KEY_ID nav konfigurēts .env failā. Skatiet STORAGE.md.';
  if (!process.env.S3_SECRET_ACCESS_KEY) return 'S3_SECRET_ACCESS_KEY nav konfigurēts .env failā. Skatiet STORAGE.md.';
  if (!process.env.S3_PUBLIC_URL) return 'S3_PUBLIC_URL nav konfigurēts .env failā. Skatiet STORAGE.md.';
  return null;
}

export function getS3Client(): S3Client {
  if (s3Instance) return s3Instance;
  const configError = getS3ConfigError();
  if (configError) throw new Error(configError);

  s3Instance = new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
    },
    // Required for Cloudflare R2 and most S3-compatible services
    forcePathStyle: false,
  });
  return s3Instance;
}

export function getS3Bucket(): string {
  return process.env.S3_BUCKET!;
}

export function buildPublicUrl(storageKey: string): string {
  const base = process.env.S3_PUBLIC_URL!.replace(/\/$/, '');
  return `${base}/${storageKey}`;
}

export function buildStorageKey(userId: string, originalName: string): string {
  const safe = originalName
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).slice(2, 10);
  return `documents/${userId}/${timestamp}-${randomId}-${safe}`;
}
