'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import TopBar from '../../components/layout/TopBar';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import AccessDenied from '../../components/ui/AccessDenied';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, generateJumisExport } from '../../utils/duplicateCheck';
import { UserRole } from '../../types/types';

export default function EksportsPage() {
  const { data: session } = useSession();
  const role = session?.user?.role as UserRole | undefined;

  if (session && role === 'klients') {
    return (
      <div className="flex flex-col">
        <TopBar title="Eksports" subtitle="" />
        <AccessDenied message="Klientiem nav piekļuves eksporta sadaļai." />
      </div>
    );
  }

  const { getFilteredDocuments, updateDocumentStatus, exportAllJson } = useApp();
  const allDocs = useMemo(() => getFilteredDocuments(), [getFilteredDocuments]);

  const readyDocs = useMemo(
    () => allDocs.filter((d) => d.status === 'gatavs_importam'),
    [allDocs]
  );

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [jumisModal, setJumisModal] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  const toggleAll = () => {
    if (selected.size === readyDocs.length) setSelected(new Set());
    else setSelected(new Set(readyDocs.map((d) => d.id)));
  };

  const toggleDoc = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectedDocs = readyDocs.filter((d) => selected.has(d.id));
  const totalSelected = selectedDocs.reduce((sum, d) => sum + Math.abs(d.totalAmount), 0);

  const handleConfirmExport = () => {
    selected.forEach((id) => updateDocumentStatus(id, 'apstiprinats'));
    setJumisModal(false);
    setExportDone(true);
    setSelected(new Set());
    setTimeout(() => setExportDone(false), 5000);
  };

  const handleDownloadBatchJson = () => {
    const data = {
      jumis_versija: '1.0',
      eksporta_datums: new Date().toISOString(),
      dokumenti_skaits: selectedDocs.length,
      kopeja_summa: totalSelected,
      dokumenti: selectedDocs.map((d) => generateJumisExport(d)),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jumis_batch_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col">
      <TopBar
        title="Eksports uz Jumis Pro"
        subtitle="Apstiprinātie dokumenti, kas ir gatavi importam"
        actions={
          <button
            onClick={exportAllJson}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Eksportēt visus JSON
          </button>
        }
      />

      <div className="flex-1 p-6 space-y-4">
        {exportDone && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-medium text-green-800 dark:text-green-300">
              Dokumenti veiksmīgi apstiprināti eksportam! Reālā Jumis Pro integrācija tiks pievienota nākamajā posmā.
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Gatavi eksportam', value: readyDocs.length, cls: 'text-green-700 dark:text-green-400' },
            { label: 'Izvēlēti', value: selected.size, cls: 'text-brand-dark dark:text-brand-light' },
            { label: 'Izvēlēto summa', value: formatCurrency(totalSelected), cls: 'text-brand-dark dark:text-brand-light' },
          ].map(({ label, value, cls }) => (
            <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-4">
              <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${cls}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Action bar */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selected.size === readyDocs.length && readyDocs.length > 0}
              onChange={toggleAll}
              className="w-4 h-4 accent-brand-dark rounded"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {selected.size > 0 ? `Izvēlēti ${selected.size} dokumenti` : 'Izvēlēties visus'}
            </span>
          </label>
          <div className="flex gap-2">
            <button
              onClick={handleDownloadBatchJson}
              disabled={selected.size === 0}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Lejupielādēt JSON
            </button>
            <button
              onClick={() => selected.size > 0 && setJumisModal(true)}
              disabled={selected.size === 0}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-brand-dark text-white rounded-xl hover:bg-brand-mid transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Eksportēt uz Jumis Pro
            </button>
          </div>
        </div>

        {/* Documents table */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 overflow-hidden">
          {readyDocs.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Nav dokumentu, kas gatavi eksportam</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Apstipriniet dokumentus dokumentu sarakstā</p>
              <Link href="/dokumenti" className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-brand-mid hover:text-brand-dark transition-colors">
                Doties uz dokumentiem →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                    <th className="w-10 px-4 py-3" />
                    {['Dokuments', 'Klients', 'Datums', 'Summa', 'Statuss', ''].map((h, i) => (
                      <th key={i} className={`${i === 3 ? 'text-right' : 'text-left'} px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {readyDocs.map((doc) => (
                    <tr key={doc.id} className={`hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-colors ${selected.has(doc.id) ? 'bg-brand-pale/30 dark:bg-brand-dark/10' : ''}`}>
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selected.has(doc.id)} onChange={() => toggleDoc(doc.id)}
                          className="w-4 h-4 accent-brand-dark rounded" />
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-gray-100">{doc.fileName}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">#{doc.documentNumber}</p>
                      </td>
                      <td className="px-4 py-3"><p className="text-sm text-gray-800 dark:text-gray-200">{doc.clientName}</p></td>
                      <td className="px-4 py-3"><span className="text-sm text-gray-600 dark:text-gray-400">{formatDate(doc.date)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(doc.totalAmount)}</span></td>
                      <td className="px-4 py-3"><StatusBadge status={doc.status} size="sm" /></td>
                      <td className="px-4 py-3">
                        <Link href={`/dokumenti/${doc.id}`} className="text-xs font-medium text-brand-mid hover:text-brand-dark dark:hover:text-brand-light transition-colors">Skatīt →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Jumis Export Modal */}
      <Modal isOpen={jumisModal} onClose={() => setJumisModal(false)} title="Eksports uz Jumis Pro">
        <div className="space-y-4">
          <div className="bg-brand-pale dark:bg-brand-dark/20 border border-brand-light dark:border-brand-mid rounded-xl p-4">
            <p className="text-sm font-semibold text-brand-dark dark:text-brand-light mb-1">Dati sagatavoti eksportam</p>
            <p className="text-xs text-brand-mid dark:text-brand-light/70 leading-relaxed">
              Reālā Jumis Pro integrācija tiks pievienota nākamajā izstrādes posmā.
              Izvēlēti <strong>{selected.size}</strong> dokumenti par kopējo summu <strong>{formatCurrency(totalSelected)}</strong>.
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700 max-h-40 overflow-y-auto">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">Eksportējamie dokumenti:</p>
            {selectedDocs.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-1 text-xs border-b border-gray-100 dark:border-gray-700 last:border-0">
                <span className="text-gray-700 dark:text-gray-300 truncate">{d.fileName}</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100 ml-2 flex-shrink-0">{formatCurrency(d.totalAmount)}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={handleConfirmExport}
              className="flex-1 px-4 py-2.5 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors">
              Apstiprināt eksportu
            </button>
            <button onClick={handleDownloadBatchJson}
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
