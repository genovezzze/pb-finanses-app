import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface OcrResult {
  documentNumber: string;
  date: string;
  supplier: string;
  receiver: string;
  regNumber: string;
  vatNumber: string;
  amountWithoutVat: number;
  vatAmount: number;
  totalAmount: number;
  documentType: 'rekins' | 'kreditrekins' | 'pavadzime' | 'ligums' | 'cits';
  direction: 'debitors' | 'kreditors';
}

const SYSTEM_PROMPT = `You are a document data extraction assistant for a Latvian accounting firm.
Extract structured data from invoices, credit notes, and other financial documents.
Always respond with valid JSON only — no explanation, no markdown.`;

const USER_PROMPT = `Extract the following fields from this document and return as JSON:
{
  "documentNumber": "invoice/document number",
  "date": "YYYY-MM-DD format",
  "supplier": "seller/supplier company name",
  "receiver": "buyer/receiver company name",
  "regNumber": "supplier registration number (reģistrācijas numurs)",
  "vatNumber": "supplier VAT number (PVN reģistrācijas numurs)",
  "amountWithoutVat": number (without VAT, decimal),
  "vatAmount": number (VAT amount, decimal),
  "totalAmount": number (total with VAT, decimal),
  "documentType": one of: "rekins" (invoice), "kreditrekins" (credit note), "pavadzime" (waybill), "ligums" (contract), "cits" (other),
  "direction": "kreditors" if this is an incoming invoice (we owe the supplier), "debitors" if this is an outgoing invoice (client owes us)
}

Use 0 for numeric fields if not found. Use empty string "" for text fields if not found.
For direction: if the document is sent TO a client, use "debitors". If received FROM a supplier, use "kreditors".`;

export async function extractDocumentData(
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<OcrResult | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;

  try {
    const base64 = fileBuffer.toString('base64');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let contentBlock: any;

    if (mimeType === 'application/pdf') {
      contentBlock = {
        type: 'document',
        source: { type: 'base64', media_type: 'application/pdf', data: base64 },
      };
    } else {
      const imgType = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
      contentBlock = {
        type: 'image',
        source: { type: 'base64', media_type: imgType, data: base64 },
      };
    }

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            contentBlock,
            { type: 'text', text: USER_PROMPT },
          ],
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const json = text.match(/\{[\s\S]*\}/)?.[0];
    if (!json) return null;

    const parsed = JSON.parse(json);

    return {
      documentNumber: String(parsed.documentNumber ?? ''),
      date: String(parsed.date ?? ''),
      supplier: String(parsed.supplier ?? ''),
      receiver: String(parsed.receiver ?? ''),
      regNumber: String(parsed.regNumber ?? ''),
      vatNumber: String(parsed.vatNumber ?? ''),
      amountWithoutVat: Number(parsed.amountWithoutVat ?? 0),
      vatAmount: Number(parsed.vatAmount ?? 0),
      totalAmount: Number(parsed.totalAmount ?? 0),
      documentType: ['rekins', 'kreditrekins', 'pavadzime', 'ligums', 'cits'].includes(parsed.documentType)
        ? parsed.documentType
        : 'cits',
      direction: parsed.direction === 'debitors' ? 'debitors' : 'kreditors',
    };
  } catch (err) {
    console.error('[ocr] extraction failed:', err);
    return null;
  }
}
