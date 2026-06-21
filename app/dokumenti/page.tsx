'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import TopBar from '../../components/layout/TopBar';
import StatusBadge from '../../components/ui/StatusBadge';
import { useApp } from '../../context/AppContext';
import { DocumentStatus, DocumentDirection, STATUS_LABELS, DIRECTION_LABELS, DOCTYPE_LABELS } from '../../types/types';
import { formatCurrency, formatDate } from '../../utils/duplicateCheck';

const ALL_STATUSES: DocumentStatus[] = [
  'sanemts', 'atpazits', 'neskaidrs', 'iespejams_duplikats',
  'gatavs_importam', 'apstiprinats', 'noraidits',
];

export default function DokumentiPage() {
  const router = useRouter();
  const { getFilteredDocuments, currentUser } = useApp();
  const allDocs = useMemo(() => getFilteredDocuments(), [getFilteredDocuments]);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<DocumentStatus | 'visi'>('visi');
  const [filterDirection, setFilterDirection] = useState<DocumentDirection | 'visi'>('visi');
  const [sortField, setSortField] = useState<'date' | 'amount' | 'uploadedAt'>('uploadedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = useMemo(() => {
    let docs = [...allDocs];
    if (search.trim()) {
      const q = search.toLowerCase();
      docs = docs.filter((d) =>
        d.fileName.toLowerCase().includes(q) ||
        d.clientName.toLowerCase().includes(q) ||
        d.documentNumber.toLowerCase().includes(q) ||
        d.supplier.toLowerCase().includes(q)
      );
    }
    if (filterStatus !== 'visi') docs = docs.filter((d) => d.status === filterStatus);
    if (filterDirection !== 'visi') docs = docs.filter((d) => d.direction === filterDirection);
    docs.sort((a, b) => {
      let valA: number, valB: number;
      if (sortField === 'amount') { valA = a.totalAmount; valB = b.totalAmount; }
      else if (sortField === 'date') { valA = new Date(a.date).getTime(); valB = new Date(b.date).getTime(); }
      else { valA = new Date(a.uploadedAt).getTime(); valB = new Date(b.uploadedAt).getTime(); }
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
    return docs;
  }, [allDocs, search, filterStatus, filterDirection, sortField, sortDir]);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('desc'); }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => (
    <svg className={`w-3.5 h-3.5 ml-1 inline-block transition-colors ${sortField === field ? 'text-brand-mid' : 'text-gray-300 dark:text-gray-600'}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor">
      {sortDir === 'asc' && sortField === field
        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />}
    </svg>
  );

  return (
    <div className="flex flex-col">
      <TopBar
        title="Dokumenti"
        subtitle={currentUser?.role === 'admin' || currentUser?.role === 'menedzers'
          ? `Visi dokumenti — ${allDocs.length} ieraksti`
          : `Jūsu dokumenti — ${allDocs.length} ieraksti`}
      />

      <div className="flex-1 p-6 space-y-4">
        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-48">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Meklēt dokumentus..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as DocumentStatus | 'visi')}
              className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-gray-50 dark:bg-gray-800 dark:text-gray-100 min-w-40"
            >
              <option value="visi">Visi statusi</option>
              {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
            <select
              value={filterDirection}
              onChange={(e) => setFilterDirection(e.target.value as DocumentDirection | 'visi')}
              className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-gray-50 dark:bg-gray-800 dark:text-gray-100 min-w-44"
            >
              <option value="visi">Visi virzieni</option>
              <option value="debitors">Debitoru rēķini</option>
              <option value="kreditors">Kreditoru rēķini</option>
            </select>
            <Link href="/augshupielade"
              className="flex items-center gap-2 px-4 py-2 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors ml-auto">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Pievienot dokumentu
            </Link>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-gray-400 dark:text-gray-500">Rāda {filtered.length} no {allDocs.length}</span>
            {(filterStatus !== 'visi' || filterDirection !== 'visi' || search) && (
              <button
                onClick={() => { setFilterStatus('visi'); setFilterDirection('visi'); setSearch(''); }}
                className="text-xs text-brand-mid hover:text-brand-dark font-medium flex items-center gap-1"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Notīrīt filtrus
              </button>
            )}
          </div>
        </div>

        {/* Empty state — no documents at all */}
        {allDocs.length === 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-12 text-center">
            <div className="w-16 h-16 bg-brand-pale dark:bg-brand-dark/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Dokumentu vēl nav</h3>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
              Augšupielādējiet pirmo dokumentu, lai sāktu apstrādi.
            </p>
            <Link href="/augshupielade"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-dark text-white text-sm font-semibold rounded-xl hover:bg-brand-mid transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Augšupielādēt dokumentu
            </Link>
          </div>
        )}

        {/* Table — only when there are documents */}
        {allDocs.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 overflow-hidden">
          <table className="w-full text-sm table-fixed">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide w-[36%]">Dokuments</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide w-[22%]">Klients</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide cursor-pointer hover:text-brand-dark w-[14%]" onClick={() => toggleSort('amount')}>
                  Summa <SortIcon field="amount" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide cursor-pointer hover:text-brand-dark w-[12%]" onClick={() => toggleSort('date')}>
                  Datums <SortIcon field="date" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide w-[14%]">Statuss</th>
                <th className="w-[2%]" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 dark:text-gray-500">
                    <svg className="w-10 h-10 mx-auto mb-3 text-gray-200 dark:text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Nav atrasts neviens dokuments ar šiem filtriem
                  </td>
                </tr>
              ) : (
                filtered.map((doc) => (
                  <tr key={doc.id} onClick={() => router.push(`/dokumenti/${doc.id}`)} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-colors group cursor-pointer">

                    {/* Dokuments: filename + number + type + direction badges */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-brand-pale dark:group-hover:bg-brand-dark/20">
                          <svg className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-dark dark:group-hover:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-gray-100 truncate leading-tight">{doc.fileName}</p>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            {doc.documentNumber && (
                              <span className="text-xs text-gray-400 dark:text-gray-500">#{doc.documentNumber}</span>
                            )}
                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded font-medium">
                              {DOCTYPE_LABELS[doc.documentType]}
                            </span>
                            <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${doc.direction === 'debitors' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'}`}>
                              {DIRECTION_LABELS[doc.direction]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Klients */}
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate leading-tight">{doc.clientName}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-4 h-4 rounded-full bg-brand-dark flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-xs font-bold" style={{ fontSize: '9px' }}>{doc.assignedAccountantName.charAt(0)}</span>
                        </div>
                        <span className="text-xs text-gray-400 dark:text-gray-500 truncate">{doc.assignedAccountantName.split(' ')[0]}</span>
                      </div>
                    </td>

                    {/* Summa */}
                    <td className="px-4 py-3 text-right">
                      <span className={`text-sm font-semibold ${doc.totalAmount < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {formatCurrency(doc.totalAmount)}
                      </span>
                    </td>

                    {/* Datums */}
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{formatDate(doc.date)}</span>
                    </td>

                    {/* Statuss */}
                    <td className="px-4 py-3">
                      <StatusBadge status={doc.status} size="sm" />
                    </td>

                    {/* Link */}
                    <td className="px-3 py-3">
                      <Link href={`/dokumenti/${doc.id}`}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 dark:text-gray-600 hover:text-brand-dark hover:bg-brand-pale dark:hover:bg-brand-dark/20 dark:hover:text-brand-light transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </div>
  );
}
