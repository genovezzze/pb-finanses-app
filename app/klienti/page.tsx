'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import TopBar from '../../components/layout/TopBar';
import AccessDenied from '../../components/ui/AccessDenied';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types/types';

export default function KlientiPage() {
  const { data: session } = useSession();
  const role = session?.user?.role as UserRole | undefined;

  const { clients, documents } = useApp();
  const [search, setSearch] = useState('');

  if (session && role === 'klients') {
    return (
      <div className="flex flex-col">
        <TopBar title="Klienti" subtitle="" />
        <AccessDenied message="Klientiem nav piekļuves klientu sarakstam." />
      </div>
    );
  }

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.regNumber.includes(search) ||
    c.vatNumber.includes(search)
  );

  const getDocCount = (clientId: string) =>
    documents.filter((d) => d.clientId === clientId).length;

  const getTotalAmount = (clientId: string) =>
    documents.filter((d) => d.clientId === clientId).reduce((sum, d) => sum + Math.abs(d.totalAmount), 0);

  const formatCurrencyShort = (n: number) =>
    new Intl.NumberFormat('lv-LV', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="flex flex-col">
      <TopBar title="Klienti" subtitle={`${clients.length} aktīvi klienti sistēmā`} />

      <div className="flex-1 p-6 space-y-4">
        {/* Search */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Meklēt klientus..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
              />
            </div>
            <span className="text-sm text-gray-400 dark:text-gray-500">{filtered.length} klienti</span>
          </div>
        </div>

        {/* Clients grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((client) => {
            const docCount = getDocCount(client.id);
            const totalAmt = getTotalAmount(client.id);
            return (
              <div key={client.id}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5 hover:shadow-card-hover transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-dark rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-sm">{client.name.replace('SIA ', '').charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{client.name}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">Reģ. nr. {client.regNumber}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium bg-brand-pale dark:bg-brand-dark/20 text-brand-dark dark:text-brand-light px-2 py-1 rounded-lg">
                    {docCount} dok.
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {[
                    ['PVN numurs', client.vatNumber],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between items-center py-1.5 border-b border-gray-50 dark:border-gray-800">
                      <span className="text-gray-400 dark:text-gray-500 font-medium">{label}</span>
                      <span className="text-gray-700 dark:text-gray-300 font-mono">{value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center py-1.5 border-b border-gray-50 dark:border-gray-800">
                    <span className="text-gray-400 dark:text-gray-500 font-medium">Grāmatvedis</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 bg-brand-dark rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{client.assignedAccountantName.charAt(0)}</span>
                      </div>
                      <span className="text-gray-700 dark:text-gray-300">{client.assignedAccountantName.split(' ')[0]}</span>
                    </div>
                  </div>
                  {client.email && (
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-50 dark:border-gray-800">
                      <span className="text-gray-400 dark:text-gray-500 font-medium">E-pasts</span>
                      <span className="text-gray-700 dark:text-gray-300 truncate max-w-36">{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex justify-between items-center py-1.5">
                      <span className="text-gray-400 dark:text-gray-500 font-medium">Tālrunis</span>
                      <span className="text-gray-700 dark:text-gray-300">{client.phone}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Kopējā apgrozījums</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatCurrencyShort(totalAmt)}</p>
                  </div>
                  <a href={`/dokumenti?client=${client.id}`}
                    className="text-xs font-medium text-brand-mid hover:text-brand-dark dark:hover:text-brand-light transition-colors flex items-center gap-1">
                    Skatīt dokumentus
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400 dark:text-gray-500">
            <svg className="w-10 h-10 mx-auto mb-3 text-gray-200 dark:text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Nav atrasts neviens klients
          </div>
        )}
      </div>
    </div>
  );
}
