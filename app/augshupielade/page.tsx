'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import TopBar from '../../components/layout/TopBar';
import { useApp } from '../../context/AppContext';
import { DocumentType, DocumentDirection, PBDocument } from '../../types/types';
import { UserRole } from '../../types/types';

function uploadWithProgress(
  formData: FormData,
  onProgress: (pct: number) => void
): Promise<PBDocument> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let body: { error?: string; code?: string } & Partial<PBDocument>;
      try { body = JSON.parse(xhr.responseText); } catch { body = {}; }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as PBDocument);
      } else {
        reject(new Error(body.error ?? 'Augšupielāde neizdevās'));
      }
    };
    xhr.onerror = () => reject(new Error('Tīkla kļūda. Pārbaudiet interneta savienojumu.'));
    xhr.open('POST', '/api/upload-document');
    xhr.send(formData);
  });
}

export default function AugshupieladePage() {
  const { data: session } = useSession();
  const role = session?.user?.role as UserRole | undefined;
  const isKlients = role === 'klients';
  const ownClientId = (session?.user as { clientProfileId?: string | null })?.clientProfileId ?? '';
  const { clients, refreshDocuments } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [clientId, setClientId] = useState(isKlients ? ownClientId : '');
  const [docType, setDocType] = useState<DocumentType>('rekins');
  const [direction, setDirection] = useState<DocumentDirection>('kreditors');
  const [submitted, setSubmitted] = useState(false);
  const [newDocId, setNewDocId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isKlients && ownClientId) setClientId(ownClientId);
  }, [isKlients, ownClientId]);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) validateAndSetFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const validateAndSetFile = (file: File) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type)) {
      setErrors((p) => ({ ...p, file: 'Atļautie formāti: PDF, JPG, PNG' }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((p) => ({ ...p, file: 'Fails pārsniedz 10 MB ierobežojumu' }));
      return;
    }
    setErrors((p) => { const n = { ...p }; delete n.file; return n; });
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!selectedFile) newErrors.file = 'Lūdzu izvēlieties failu';
    if (!clientId) newErrors.client = 'Lūdzu izvēlieties klientu';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setIsLoading(true);
    setUploadProgress(0);
    setErrors({});

    const fd = new FormData();
    fd.append('file', selectedFile!);
    fd.append('clientId', clientId);
    fd.append('documentType', docType);
    fd.append('direction', direction);

    try {
      const created = await uploadWithProgress(fd, setUploadProgress);
      await refreshDocuments();
      setNewDocId(created.id);
      setSubmitted(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Neizdevās augšupielādēt dokumentu.';
      setErrors({ submit: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setClientId('');
    setDocType('rekins');
    setDirection('kreditors');
    setSubmitted(false);
    setNewDocId('');
    setUploadProgress(0);
    setErrors({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col">
      <TopBar title="Augšupielāde" subtitle="Pievienojiet jaunu dokumentu apstrādei" />

      <div className="flex-1 p-6">
        {submitted ? (
          <div className="max-w-xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-8 text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Dokuments veiksmīgi augšupielādēts un saglabāts sistēmā!
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">
              <strong className="text-gray-700 dark:text-gray-200">{selectedFile?.name}</strong> ir saglabāts storage un pievienots dokumentu sarakstam.
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mb-6">
              Klients: <strong className="text-gray-600 dark:text-gray-300">{clients.find((c) => c.id === clientId)?.name}</strong>
            </p>
            <div className="bg-brand-pale dark:bg-brand-dark/20 rounded-xl p-4 mb-6 text-left">
              <p className="text-xs font-semibold text-brand-dark dark:text-brand-light uppercase tracking-wide mb-2">Nākamie soļi</p>
              {[
                'Dokuments saglabāts ar statusu "Saņemts"',
                'OCR atpazīs dokumenta datus (nākamajā posmā)',
                'Grāmatvedis pārbaudīs un apstiprinās datus',
                'Dokuments tiks sagatavots importam uz Jumis Pro',
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-brand-mid dark:text-brand-light/80 mb-1.5">
                  <div className="w-5 h-5 bg-brand-dark text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                  {step}
                </div>
              ))}
            </div>
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={handleReset}
                className="px-5 py-2.5 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors">
                Augšupielādēt vēl vienu
              </button>
              <a href={`/dokumenti/${newDocId}`}
                className="px-5 py-2.5 border border-brand-mid text-brand-dark dark:text-brand-light text-sm font-medium rounded-xl hover:bg-brand-pale dark:hover:bg-brand-dark/20 transition-colors">
                Atvērt dokumentu
              </a>
              <a href="/dokumenti"
                className="px-5 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Skatīt visus dokumentus
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-4">

            {/* Storage warning */}
            {(errors.submit?.includes('S3') || errors.submit?.includes('konfigurēts')) && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-4 flex items-start gap-3">
                <svg className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Storage nav konfigurēts</p>
                  <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">{errors.submit}</p>
                  <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                    Skatiet <strong>STORAGE.md</strong> failu, kā izveidot Cloudflare R2 bucket un aizpildīt .env.local.
                  </p>
                </div>
              </div>
            )}

            {/* File drop zone */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Dokumenta fails</h3>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleFileDrop}
                onClick={() => !isLoading && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 cursor-pointer text-center transition-all ${
                  isLoading ? 'pointer-events-none opacity-60'
                    : isDragging ? 'border-brand-light bg-brand-pale dark:bg-brand-dark/20'
                    : errors.file ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10'
                    : selectedFile ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/10'
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:border-brand-light hover:bg-brand-pale dark:hover:bg-brand-dark/20'
                }`}
              >
                <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
                {selectedFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                      {selectedFile.type === 'application/pdf'
                        ? <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        : <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      }
                    </div>
                    <p className="text-sm font-semibold text-green-800 dark:text-green-300">{selectedFile.name}</p>
                    <p className="text-xs text-green-600 dark:text-green-400">{formatFileSize(selectedFile.size)}</p>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                      className="text-xs text-red-500 hover:text-red-700 mt-1">Noņemt failu</button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Velciet failu šeit vai <span className="text-brand-mid font-semibold">klikšķiniet, lai izvēlētos</span>
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">PDF, JPG, PNG · maks. 10 MB</p>
                  </div>
                )}
              </div>
              {errors.file && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" /></svg>
                  {errors.file}
                </p>
              )}
            </div>

            {/* Form fields */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Dokumenta informācija</h3>
              <div className="space-y-4">
                {isKlients ? (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Klients</label>
                    <p className="px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                      {clients.find((c) => c.id === clientId)?.name ?? '—'}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                      Klients <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={clientId}
                      onChange={(e) => { setClientId(e.target.value); setErrors((p) => { const n = { ...p }; delete n.client; return n; }); }}
                      className={`w-full px-3 py-2.5 text-sm border rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all ${errors.client ? 'border-red-300 dark:border-red-700' : 'border-gray-200 dark:border-gray-700'}`}
                    >
                      <option value="">— Izvēlieties klientu —</option>
                      {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {errors.client && <p className="text-xs text-red-500 mt-1">{errors.client}</p>}
                    {clientId && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Atbildīgais grāmatvedis: <strong className="text-gray-600 dark:text-gray-300">{clients.find((c) => c.id === clientId)?.assignedAccountantName}</strong>
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Dokumenta tips</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { v: 'rekins', l: 'Rēķins' }, { v: 'kreditrekins', l: 'Kredītrēķins' },
                      { v: 'pavadzime', l: 'Pavadzīme' }, { v: 'ligums', l: 'Līgums' }, { v: 'cits', l: 'Cits' },
                    ] as { v: DocumentType; l: string }[]).map(({ v, l }) => (
                      <button key={v} type="button" onClick={() => setDocType(v)}
                        className={`px-2 py-2 rounded-xl text-xs font-medium border transition-all ${docType === v ? 'bg-brand-dark text-white border-brand-dark shadow-sm' : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Dokumenta virziens</label>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { v: 'debitors', l: 'Debitoru rēķins', desc: 'Mūsu klients mums parādā' },
                      { v: 'kreditors', l: 'Kreditoru rēķins', desc: 'Mēs esam parādā piegādātājam' },
                    ] as { v: DocumentDirection; l: string; desc: string }[]).map(({ v, l, desc }) => (
                      <button key={v} type="button" onClick={() => setDirection(v)}
                        className={`px-3 py-3 rounded-xl text-left border transition-all ${direction === v ? 'bg-brand-dark text-white border-brand-dark shadow-sm' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                        <p className={`text-xs font-semibold ${direction === v ? 'text-white' : 'text-gray-800 dark:text-gray-200'}`}>{l}</p>
                        <p className={`text-xs mt-0.5 ${direction === v ? 'text-white/70' : 'text-gray-400 dark:text-gray-500'}`}>{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* General error */}
            {errors.submit && !errors.submit.includes('konfigurēts') && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-4 py-3 border border-red-100 dark:border-red-800">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errors.submit}
              </div>
            )}

            {/* Upload progress */}
            {isLoading && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    {uploadProgress < 100 ? 'Augšupielādē failu...' : 'Saglabā datubāzē...'}
                  </span>
                  <span className="text-xs font-bold text-brand-dark dark:text-brand-light">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                  <div className="bg-brand-dark h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            <button type="submit" disabled={isLoading}
              className="w-full py-3 bg-brand-dark text-white font-semibold rounded-xl hover:bg-brand-mid transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm">
              {isLoading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Augšupielādē...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Augšupielādēt dokumentu
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
