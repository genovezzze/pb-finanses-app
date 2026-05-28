import { PBDocument } from '../types/types';

interface DuplicateResult {
  isDuplicate: boolean;
  matchedDocumentId: string | null;
  matchScore: number;
  matchedFields: string[];
}

/**
 * Pārbauda, vai dokuments ir iespējams dublikāts.
 * Ja sakrīt vismaz 3 no 4 laukiem (numurs, piegādātājs, datums, summa),
 * dokuments tiek atzīmēts kā iespējams dublikāts.
 */
export function checkForDuplicate(
  doc: PBDocument,
  allDocuments: PBDocument[]
): DuplicateResult {
  const otherDocs = allDocuments.filter((d) => d.id !== doc.id);

  for (const other of otherDocs) {
    const matchedFields: string[] = [];

    // Pārbaude 1: Dokumenta numurs
    if (
      doc.documentNumber &&
      other.documentNumber &&
      doc.documentNumber.trim().toLowerCase() === other.documentNumber.trim().toLowerCase()
    ) {
      matchedFields.push('Dokumenta numurs');
    }

    // Pārbaude 2: Piegādātājs
    if (
      doc.supplier &&
      other.supplier &&
      doc.supplier.trim().toLowerCase() === other.supplier.trim().toLowerCase()
    ) {
      matchedFields.push('Piegādātājs');
    }

    // Pārbaude 3: Datums
    if (doc.date && other.date && doc.date === other.date) {
      matchedFields.push('Datums');
    }

    // Pārbaude 4: Kopējā summa (ar toleranci ±0.01 EUR)
    if (Math.abs(doc.totalAmount - other.totalAmount) < 0.01) {
      matchedFields.push('Kopējā summa');
    }

    if (matchedFields.length >= 3) {
      return {
        isDuplicate: true,
        matchedDocumentId: other.id,
        matchScore: matchedFields.length,
        matchedFields,
      };
    }
  }

  return {
    isDuplicate: false,
    matchedDocumentId: null,
    matchScore: 0,
    matchedFields: [],
  };
}

/**
 * Formatē skaitli kā valūtu (EUR)
 */
export function formatCurrency(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('lv-LV', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formatē datumu latviešu formātā
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('lv-LV', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

/**
 * Ģenerē JSON eksporta objektu Jumis Pro formātam
 */
export function generateJumisExport(doc: PBDocument): object {
  return {
    jumis_versija: '1.0',
    eksporta_datums: new Date().toISOString(),
    dokuments: {
      id: doc.id,
      numurs: doc.documentNumber,
      tips: doc.documentType,
      virziens: doc.direction,
      datums: doc.date,
      piegadataj: doc.supplier,
      sanemejs: doc.receiver,
      reg_numurs: doc.regNumber,
      pvn_numurs: doc.vatNumber,
      summa_bez_pvn: doc.amountWithoutVat,
      pvn_summa: doc.vatAmount,
      kopeja_summa: doc.totalAmount,
      valuta: doc.currency,
      klients: doc.clientName,
      gramatavedis: doc.assignedAccountantName,
      fails: doc.fileName,
    },
  };
}
