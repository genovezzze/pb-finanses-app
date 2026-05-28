# Failu glabāšanas konfigurācija

PB Finanses izmanto **S3-compatible** storage dokumentu failiem.
Dokumentu **metadati** tiek glabāti Neon PostgreSQL, bet **faili** — storage bucket.

---

## Ieteicamais variants: Cloudflare R2

Cloudflare R2 ir bezmaksas līdz 10 GB un nav ienākošo datu maksas.

### 1. Izveidojiet R2 bucket

1. Atveriet [Cloudflare Dashboard](https://dash.cloudflare.com) → **R2 Object Storage**
2. Nospiediet **Create bucket**
3. Nosaukums: `pb-finanses-documents` (vai jebkurš cits)
4. Location: `Automatic` (vai EU, ja nepieciešams)
5. Nospiediet **Create bucket**

### 2. Ieslēdziet Public Access

1. Atveriet izveidoto bucket → **Settings** → **Public Access**
2. Nospiediet **Allow Access** → apstipriniet
3. Nokopējiet **Public bucket URL** — izskatās kā `https://pub-xxxx.r2.dev`

> Alternatīva: pievienojiet pašu domēnu (piemēram, `docs.pbfinanses.lv`) bucket iestatījumos.

### 3. Izveidojiet API Token (Access Key)

1. Cloudflare Dashboard → **R2** → **Manage R2 API Tokens**
2. Nospiediet **Create API Token**
3. Atļaujas: **Object Read & Write**
4. Bucket: ierobežojiet tikai uz `pb-finanses-documents`
5. Nospiediet **Create API Token**
6. Nokopējiet **Access Key ID** un **Secret Access Key** (parādās tikai vienu reizi!)

### 4. Iegūstiet S3 Endpoint

1. Cloudflare Dashboard → **R2** → izvēlieties bucket → **Settings**
2. Sadaļā **S3 API** redzat endpoint — izskatās kā:
   `https://abc123def456.r2.cloudflarestorage.com`

### 5. Aizpildiet .env.local

```env
S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=pb-finanses-documents
S3_ACCESS_KEY_ID=<your_access_key_id>
S3_SECRET_ACCESS_KEY=<your_secret_access_key>
S3_PUBLIC_URL=https://pub-<HASH>.r2.dev
```

---

## AWS S3

```env
S3_ENDPOINT=https://s3.eu-north-1.amazonaws.com
S3_REGION=eu-north-1
S3_BUCKET=pb-finanses-documents
S3_ACCESS_KEY_ID=AKIA...
S3_SECRET_ACCESS_KEY=...
S3_PUBLIC_URL=https://pb-finanses-documents.s3.eu-north-1.amazonaws.com
```

Bucket policy jāiestata kā public read (vai izmantot presigned URLs — nākamajā versijā).

---

## Kā darbojas failu augšupielāde

```
Pārlūks → POST /api/upload-document (multipart/form-data)
              ↓
        Auth pārbaude (NextAuth session)
              ↓
        Faila validācija (tips, izmērs) — server-side
              ↓
        Faila augšupielāde → S3 bucket (PutObjectCommand)
              ↓
        Faila publiskais URL = S3_PUBLIC_URL + storage key
              ↓
        Ieraksts Neon PostgreSQL documents tabulā
        (file_url, file_storage_key, file_type, file_size)
              ↓
        Atbilde frontendā → parāda dokumentu
```

**Neon glabā:** dokumenta metadati (klients, summas, statuss, file_url, utt.)
**Storage glabā:** pats fails (PDF / JPG / PNG binārie dati)

Storage key formāts: `documents/{userId}/{timestamp}-{randomId}-{safeFileName}`

---

## Failu skatīšana

- **PDF** — tiek atvērts jaunā pārlūka cilnē ar pogu "Atvērt dokumentu"
- **JPG / PNG** — tiek parādīts priekšskatījums tieši dokumenta lapā

---

## Kā pievienot OCR nākotnē

OCR (piemēram, Google Vision vai AWS Textract) var pievienot `POST /api/upload-document` route pēc S3 augšupielādes:

```typescript
// Pēc S3 upload...
const ocrResult = await callOCR(fileBuffer, file.type);
// Saglabāt atpazītos laukus document_fields tabulā
```

Alternatīvi — background job (webhook vai queue), kas apstrādā dokumentu pēc augšupielādes.

---

## Testēšana lokāli

Ja S3 nav konfigurēts, augšupielāde atgriezīs kļūdu:
> `S3_ENDPOINT nav konfigurēts .env failā. Skatiet STORAGE.md.`

Lai testētu bez reāla cloud:
1. Uzstādiet [MinIO](https://min.io/docs/minio/container/index.html) lokāli (Docker):
   ```bash
   docker run -p 9000:9000 -p 9001:9001 minio/minio server /data --console-address ":9001"
   ```
2. `.env.local`:
   ```env
   S3_ENDPOINT=http://localhost:9000
   S3_REGION=us-east-1
   S3_BUCKET=pb-finanses-documents
   S3_ACCESS_KEY_ID=minioadmin
   S3_SECRET_ACCESS_KEY=minioadmin
   S3_PUBLIC_URL=http://localhost:9000/pb-finanses-documents
   ```
3. Izveidojiet bucket MinIO konsolē: http://localhost:9001
