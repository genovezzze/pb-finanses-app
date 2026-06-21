import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';
import { getS3Client, getS3Bucket, buildPublicUrl, buildStorageKey, getS3ConfigError } from '../../../lib/s3';
import { extractDocumentData } from '../../../lib/ocr';

const ALLOWED_MIME = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  // 1. Auth check
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Nav autorizācijas' }, { status: 401 });
  }

  // 2. S3 config check — return 503 so the frontend shows a clear message
  const s3Error = getS3ConfigError();
  if (s3Error) {
    return NextResponse.json({ error: s3Error, code: 'S3_NOT_CONFIGURED' }, { status: 503 });
  }

  // 3. Parse multipart form data
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Neizdevās parsēt formas datus' }, { status: 400 });
  }

  const file = formData.get('file') as File | null;
  const clientId = (formData.get('clientId') as string | null)?.trim();
  const documentType = (formData.get('documentType') as string | null) ?? 'cits';
  const direction = (formData.get('direction') as string | null) ?? 'kreditors';

  if (!file || file.size === 0) {
    return NextResponse.json({ error: 'Fails nav pievienots' }, { status: 400 });
  }
  if (!clientId) {
    return NextResponse.json({ error: 'Klients nav norādīts' }, { status: 400 });
  }

  // 4. Server-side file type validation (never trust the client)
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: 'Neatļauts faila tips. Atļautie formāti: PDF, JPG, PNG' },
      { status: 400 }
    );
  }

  // 5. Server-side file size validation
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Fails pārsniedz 10 MB ierobežojumu' },
      { status: 400 }
    );
  }

  // 6. Load client, check it exists
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) {
    return NextResponse.json({ error: 'Klients nav atrasts' }, { status: 404 });
  }

  // 7. Role-based access
  const { role, id: userId } = session.user;
  if (role === 'darbinieks' && client.assignedAccountantId !== userId) {
    return NextResponse.json(
      { error: 'Varat augšupielādēt dokumentus tikai saviem klientiem' },
      { status: 403 }
    );
  }
  if (role === 'klients') {
    const clientProfileId = (session.user as { clientProfileId?: string | null }).clientProfileId;
    if (!clientProfileId || clientProfileId !== clientId) {
      return NextResponse.json(
        { error: 'Varat augšupielādēt dokumentus tikai savai uzņēmumam' },
        { status: 403 }
      );
    }
  }

  // 8. Build storage key:  documents/{userId}/{timestamp}-{randomId}-{safeFileName}
  const storageKey = buildStorageKey(userId, file.name);

  // 9. Upload file to S3-compatible storage
  const fileBuffer = Buffer.from(await file.arrayBuffer());
  try {
    await getS3Client().send(
      new PutObjectCommand({
        Bucket: getS3Bucket(),
        Key: storageKey,
        Body: fileBuffer,
        ContentType: file.type,
        ContentDisposition: `inline; filename="${storageKey.split('/').pop()}"`,
      })
    );
  } catch (err) {
    console.error('[upload-document] S3 error:', err);
    return NextResponse.json(
      { error: 'Neizdevās augšupielādēt failu storage. Pārbaudiet S3 konfigurāciju.' },
      { status: 502 }
    );
  }

  const fileUrl = buildPublicUrl(storageKey);

  // 10. OCR — extract document data with Claude (best-effort, non-blocking)
  const ocr = await extractDocumentData(fileBuffer, file.type, file.name);

  // 11. Create document record in Neon
  try {
    const doc = await prisma.document.create({
      data: {
        fileName: file.name,
        fileUrl,
        fileStorageKey: storageKey,
        fileType: file.type,
        fileSize: file.size,
        clientId,
        clientName: client.name,
        documentType: (ocr?.documentType ?? documentType) as never,
        direction: (ocr?.direction ?? direction) as never,
        documentNumber: ocr?.documentNumber ?? '',
        date: ocr?.date ?? new Date().toISOString().split('T')[0],
        supplier: ocr?.supplier ?? '',
        receiver: ocr?.receiver ?? client.name,
        regNumber: ocr?.regNumber ?? '',
        vatNumber: ocr?.vatNumber ?? '',
        amountWithoutVat: ocr?.amountWithoutVat ?? 0,
        vatAmount: ocr?.vatAmount ?? 0,
        totalAmount: ocr?.totalAmount ?? 0,
        currency: 'EUR',
        status: ocr ? 'atpazits' : 'sanemts',
        assignedAccountantId: client.assignedAccountantId,
        assignedAccountantName: client.assignedAccountantName,
      },
    });

    return NextResponse.json(mapDoc(doc), { status: 201 });
  } catch (err) {
    console.error('[upload-document] DB error:', err);
    return NextResponse.json(
      { error: 'Fails augšupielādēts, bet neizdevās saglabāt datubāzē' },
      { status: 500 }
    );
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDoc(d: any) {
  return {
    id: d.id,
    fileName: d.fileName,
    fileUrl: d.fileUrl ?? null,
    fileStorageKey: d.fileStorageKey ?? null,
    fileType: d.fileType ?? null,
    fileSize: d.fileSize ?? null,
    clientId: d.clientId,
    clientName: d.clientName,
    documentType: d.documentType,
    direction: d.direction,
    documentNumber: d.documentNumber,
    date: d.date,
    supplier: d.supplier,
    receiver: d.receiver,
    regNumber: d.regNumber,
    vatNumber: d.vatNumber,
    amountWithoutVat: d.amountWithoutVat,
    vatAmount: d.vatAmount,
    totalAmount: d.totalAmount,
    currency: d.currency,
    status: d.status,
    assignedAccountantId: d.assignedAccountantId,
    assignedAccountantName: d.assignedAccountantName,
    uploadedAt: d.uploadedAt instanceof Date ? d.uploadedAt.toISOString() : d.uploadedAt,
    notes: d.notes ?? undefined,
  };
}
