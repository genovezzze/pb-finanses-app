'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import TopBar from '../../../components/layout/TopBar';
import StatusBadge from '../../../components/ui/StatusBadge';
import Modal from '../../../components/ui/Modal';
import { useApp } from '../../../context/AppContext';
import { DocumentStatus, STATUS_LABELS, UserRole } from '../../../types/types';
import { checkForDuplicate, formatCurrency, formatDate, generateJumisExport } from '../../../utils/duplicateCheck';
import { PBDocument } from '../../../types/types';

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const role = session?.user?.role as UserRole | undefined;
  const isReadOnly = role === 'klients';

  const { getDocumentById, documents, updateDocument, updateDocumentStatus } = useApp();

  const doc = useMemo(() => getDocumentById(id), [id, getDocumentById]);

  const [editData, setEditData] = useState<Partial<PBDocument>>({});
  const [isEdited, setIsEdited] = useState(false);
  const [jumisModal, setJumisModal] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (doc) setEditData({ ...doc });
  }, [doc]);

  const duplicateResult = useMemo(() => {
    if (!doc) return null;
    return checkForDuplicate(doc, documents);
  }, [doc, documents]);

  const matchedDoc = useMemo(() => {
    if (!duplicateResult?.matchedDocumentId) return null;
    return documents.find((d) => d.id === duplicateResult.matchedDocumentId);
  }, [duplicateResult, documents]);

  if (!doc) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-gray-500 dark:text-gray-400">Dokuments nav atrasts.</p>
        <Link href="/dokumenti" className="text-brand-mid hover:text-brand-dark text-sm font-medium">← Atpakaļ uz sarakstu</Link>
      </div>
    );
  }

  const handleChange = (field: keyof PBDocument, value: string | number) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
    setIsEdited(true);
  };

  const handleSave = () => {
    updateDocument(doc.id, editData);
    setIsEdited(false);
    setSavedMsg('Izmaiņas saglabātas!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleStatusChange = (status: DocumentStatus) => {
    updateDocumentStatus(doc.id, status);
    setEditData((prev) => ({ ...prev, status }));
    setSavedMsg(`Statuss mainīts uz: ${STATUS_LABELS[status]}`);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleDownloadJson = () => {
    const data = generateJumisExport({ ...doc, ...editData } as PBDocument);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jumis_${doc.id}_${doc.documentNumber || 'dokuments'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const InputField = ({ label, field, type = 'text', disabled = false }: {
    label: string; field: keyof PBDocument; type?: string; disabled?: boolean;
  }) => {
    const isDisabled = disabled || isReadOnly;
    return (
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{label}</label>
        <input
          type={type}
          value={String((editData[field] !== undefined ? editData[field] : doc[field]) ?? '')}
          onChange={(e) => handleChange(field, type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
          disabled={isDisabled}
          className={`w-full px-3 py-2 text-sm border rounded-xl outline-none transition-all ${
            isDisabled
              ? 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-500 border-gray-100 dark:border-gray-700 cursor-not-allowed'
              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-brand-light focus:border-transparent hover:border-brand-light'
          }`}
        />
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      <TopBar title="Dokumenta detaļas" />

      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/dokumenti" className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Atpakaļ
            </Link>
            <span className="text-gray-300 dark:text-gray-600">/</span>
            <StatusBadge status={(editData.status as DocumentStatus) || doc.status} />
          </div>
          {savedMsg && (
            <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300 px-4 py-2 rounded-xl text-sm font-medium">
              <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {savedMsg}
            </div>
          )}
        </div>

        {/* Duplicate warning */}
        {duplicateResult?.isDuplicate && (
          <div className="bg-brand-pale dark:bg-brand-dark/20 border border-brand-light dark:border-brand-mid rounded-2xl p-4 mb-5 flex items-start gap-3">
            <div className="w-8 h-8 bg-brand-light/30 dark:bg-brand-dark/40 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-brand-dark dark:text-brand-light">
                Iespējams dublikāts — nepieciešama grāmatveža pārbaude
              </p>
              <p className="text-xs text-brand-mid dark:text-brand-light/70 mt-0.5">
                Sakritušie lauki: <strong>{duplicateResult.matchedFields.join(', ')}</strong>
                {matchedDoc && (
                  <> · Iespējamais dublikāts:{' '}
                    <Link href={`/dokumenti/${matchedDoc.id}`} className="underline hover:text-brand-dark dark:hover:text-brand-light">
                      {matchedDoc.fileName}
                    </Link>
                  </>
                )}
              </p>
            </div>
            {!isReadOnly && (
              <button
                onClick={() => handleStatusChange('iespejams_duplikats')}
                className="text-xs bg-brand-dark text-white px-3 py-1.5 rounded-lg font-medium hover:bg-brand-mid transition-colors flex-shrink-0"
              >
                Atzīmēt kā dublikātu
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left */}
          <div className="lg:col-span-2 space-y-4">
            {/* File preview */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Dokumenta priekšskatījums</h3>

              {doc.fileUrl && (doc.fileType === 'image/jpeg' || doc.fileType === 'image/png') ? (
                /* ── Image preview ── */
                <div className="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={doc.fileUrl} alt={doc.fileName} className="w-full object-contain max-h-96" />
                </div>
              ) : doc.fileUrl && doc.fileType === 'application/pdf' ? (
                /* ── PDF open button ── */
                <div className="aspect-[3/4] bg-gradient-to-b from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/10 rounded-xl border border-red-100 dark:border-red-800 flex flex-col items-center justify-center gap-3">
                  <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-xl shadow-md flex items-center justify-center">
                    <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">PDF dokuments</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{doc.fileName}</p>
                  </div>
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-xl transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Atvērt dokumentu
                  </a>
                </div>
              ) : (
                /* ── No file placeholder ── */
                <div className="aspect-[3/4] bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-850 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-3">
                  <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-xl shadow-md flex items-center justify-center">
                    <svg className="w-7 h-7 text-brand-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Nav augšupielādēta datne</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Augšupielādējiet dokumentu, lai skatītu</p>
                  </div>
                </div>
              )}

              <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-1">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Faila informācija</p>
                <p className="text-sm text-gray-800 dark:text-gray-200 font-medium break-all">{doc.fileName}</p>
                {doc.fileSize && (
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Izmērs: {doc.fileSize < 1024 * 1024 ? `${(doc.fileSize / 1024).toFixed(1)} KB` : `${(doc.fileSize / (1024 * 1024)).toFixed(1)} MB`}
                  </p>
                )}
                <p className="text-xs text-gray-400 dark:text-gray-500">Augšupielādēts: {formatDate(doc.uploadedAt.split('T')[0])}</p>
                {doc.fileUrl && (
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-brand-mid hover:text-brand-dark font-medium mt-1 transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Atvērt dokumentu jaunā cilnē
                  </a>
                )}
              </div>
            </div>

            {/* Status change — hidden for klients */}
            {!isReadOnly && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Mainīt statusu</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(['sanemts', 'atpazits', 'neskaidrs', 'gatavs_importam', 'apstiprinats', 'noraidits'] as DocumentStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      className={`px-2 py-2 rounded-xl text-xs font-medium transition-all border ${
                        (editData.status || doc.status) === s
                          ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right */}
          <div className="lg:col-span-3 space-y-4">
            {/* Action buttons — hidden for klients */}
            {!isReadOnly && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => handleStatusChange('apstiprinats')}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Apstiprināt
              </button>
              <button onClick={() => handleStatusChange('iespejams_duplikats')}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-mid text-white text-sm font-medium rounded-xl hover:bg-brand-dark transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Atzīmēt kā dublikātu
              </button>
              <button onClick={() => handleStatusChange('neskaidrs')}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-500 dark:bg-gray-600 text-white text-sm font-medium rounded-xl hover:bg-gray-600 dark:hover:bg-gray-500 transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Nosūtīt pārbaudei
              </button>
              <button onClick={() => setJumisModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors ml-auto">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Sagatavot eksportam
              </button>
            </div>
            )}

            {/* Document data card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                <div className="w-5 h-5 bg-brand-pale dark:bg-brand-dark/20 rounded-md flex items-center justify-center">
                  <svg className="w-3 h-3 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                Atpazītie dati
                <span className="text-xs text-gray-400 dark:text-gray-500 font-normal ml-1">(rediģējami)</span>
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <InputField label="Dokumenta numurs" field="documentNumber" />
                <InputField label="Datums" field="date" type="date" />
                <InputField label="Piegādātājs" field="supplier" />
                <InputField label="Saņēmējs" field="receiver" />
                <InputField label="Reģistrācijas numurs" field="regNumber" />
                <InputField label="PVN numurs" field="vatNumber" />
                <InputField label="Summa bez PVN (EUR)" field="amountWithoutVat" type="number" />
                <InputField label="PVN summa (EUR)" field="vatAmount" type="number" />
                <InputField label="Kopējā summa (EUR)" field="totalAmount" type="number" />
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Valūta</label>
                  <select value={String(editData.currency ?? doc.currency)} onChange={(e) => handleChange('currency', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100">
                    <option>EUR</option><option>USD</option><option>GBP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Dokumenta virziens</label>
                  <select value={String(editData.direction ?? doc.direction)} onChange={(e) => handleChange('direction', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100">
                    <option value="debitors">Debitoru rēķins</option>
                    <option value="kreditors">Kreditoru rēķins</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Dokumenta tips</label>
                  <select value={String(editData.documentType ?? doc.documentType)} onChange={(e) => handleChange('documentType', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100">
                    <option value="rekins">Rēķins</option>
                    <option value="kreditrekins">Kredītrēķins</option>
                    <option value="pavadzime">Pavadzīme</option>
                    <option value="ligums">Līgums</option>
                    <option value="cits">Cits</option>
                  </select>
                </div>
                <InputField label="Noteiktais klients" field="clientName" />
                <InputField label="Atbildīgais grāmatvedis" field="assignedAccountantName" />
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Piezīmes</label>
                <textarea
                  value={String(editData.notes ?? doc.notes ?? '')}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  rows={2}
                  placeholder="Pievienot piezīmi..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light resize-none bg-white dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
                />
              </div>

              <div className="mt-4 p-4 bg-brand-pale dark:bg-brand-dark/20 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-brand-mid dark:text-brand-light/70 font-medium">Kopējā summa</p>
                    <p className="text-2xl font-bold text-brand-dark dark:text-brand-light">
                      {formatCurrency(Number(editData.totalAmount ?? doc.totalAmount))}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-brand-mid dark:text-brand-light/70 font-medium">{doc.clientName}</p>
                    <p className="text-xs text-brand-mid dark:text-brand-light/70">{formatDate(String(editData.date ?? doc.date))}</p>
                  </div>
                </div>
              </div>

              {isEdited && !isReadOnly && (
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button onClick={() => { setEditData({ ...doc }); setIsEdited(false); }}
                    className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    Atcelt
                  </button>
                  <button onClick={handleSave}
                    className="px-4 py-2 text-sm bg-brand-dark text-white rounded-xl font-medium hover:bg-brand-mid transition-colors">
                    Saglabāt izmaiņas
                  </button>
                </div>
              )}
              {isReadOnly && (
                <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-7a1 1 0 10-2 0v3a1 1 0 102 0V8z" />
                  </svg>
                  Skatīšanās režīms — rediģēšana nav atļauta
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Jumis Export Modal */}
      <Modal isOpen={jumisModal} onClose={() => setJumisModal(false)} title="Eksports uz Jumis Pro">
        <div className="space-y-4">
          <div className="bg-brand-pale dark:bg-brand-dark/20 border border-brand-light dark:border-brand-mid rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-brand-dark/10 dark:bg-brand-dark/40 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-dark dark:text-brand-light">Dati sagatavoti eksportam</p>
                <p className="text-xs text-brand-mid dark:text-brand-light/70 mt-1 leading-relaxed">
                  Reālā Jumis Pro integrācija tiks pievienota nākamajā izstrādes posmā. Pagaidām varat lejupielādēt JSON formāta datus.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">Eksporta dati:</p>
            <div className="space-y-1.5">
              {[
                ['Dokuments', doc.fileName],
                ['Numurs', doc.documentNumber || '—'],
                ['Klients', doc.clientName],
                ['Summa', formatCurrency(Number(editData.totalAmount ?? doc.totalAmount))],
                ['Datums', formatDate(String(editData.date ?? doc.date))],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">{label}:</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => { handleStatusChange('gatavs_importam'); setJumisModal(false); }}
              className="flex-1 px-4 py-2.5 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors">
              Atzīmēt kā gatavu importam
            </button>
            <button onClick={handleDownloadJson}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-mid text-white text-sm font-medium rounded-xl hover:bg-brand-dark transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Lejupielādēt JSON
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
