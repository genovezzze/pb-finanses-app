'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import TopBar from '../components/layout/TopBar';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/duplicateCheck';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  href?: string;
  description?: string;
}

function StatCard({ title, value, icon, color, bgColor, href, description }: StatCardProps) {
  const inner = (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-card border border-gray-100 dark:border-gray-800 hover:shadow-card-hover transition-all ${href ? 'cursor-pointer' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
          {description && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{description}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bgColor}`}>
          {icon}
        </div>
      </div>
    </div>
  );
  if (href) return <Link href={href}>{inner}</Link>;
  return inner;
}

const futureItems = [
  { title: 'Integrācija ar mājaslapu', desc: 'Klientu portāls dokumentu augšupielādei caur PB Finanses mājaslapu.', icon: '🌐', color: 'bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:border-blue-800' },
  { title: 'Klienta portāls', desc: 'Klienti patstāvīgi augšupielādē dokumentus un seko to statusam.', icon: '👤', color: 'bg-purple-50 border-purple-100 dark:bg-purple-900/20 dark:border-purple-800' },
  { title: 'OneDrive sinhronizācija', desc: 'Automātiska dokumentu sinhronizācija no OneDrive mapēm.', icon: '☁️', color: 'bg-sky-50 border-sky-100 dark:bg-sky-900/20 dark:border-sky-800' },
  { title: 'OCR / AI atpazīšana', desc: 'Automātiska datu iegūšana no PDF un attēlu dokumentiem ar mākslīgā intelekta palīdzību.', icon: '🤖', color: 'bg-green-50 border-green-100 dark:bg-green-900/20 dark:border-green-800' },
  { title: 'Jumis Pro API', desc: 'Tieša integrācija ar Jumis Pro grāmatvedības sistēmu datu importam.', icon: '⚡', color: 'bg-brand-pale border-brand-light dark:bg-brand-dark/20 dark:border-brand-mid' },
  { title: 'E-pasta paziņojumi', desc: 'Automātiski paziņojumi klientiem un grāmatvežiem par dokumentu statusu.', icon: '✉️', color: 'bg-rose-50 border-rose-100 dark:bg-rose-900/20 dark:border-rose-800' },
  { title: 'Lursoft integrācija', desc: 'Jaunu klientu automatizēta piesaiste ar Lursoft uzņēmumu datubāzes palīdzību.', icon: '🔍', color: 'bg-indigo-50 border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800' },
];

export default function DashboardPage() {
  const { getFilteredDocuments, currentUser } = useApp();
  const docs = useMemo(() => getFilteredDocuments(), [getFilteredDocuments]);

  const stats = useMemo(() => {
    const total = docs.length;
    const jaunie = docs.filter((d) => d.status === 'sanemts').length;
    const atpaziti = docs.filter((d) => ['atpazits', 'apstiprinats', 'gatavs_importam'].includes(d.status)).length;
    const duplikati = docs.filter((d) => d.status === 'iespejams_duplikats').length;
    const gaida = docs.filter((d) => d.status === 'neskaidrs').length;
    const eksportam = docs.filter((d) => d.status === 'gatavs_importam').length;
    const totalSum = docs.reduce((sum, d) => sum + Math.abs(d.totalAmount), 0);
    return { total, jaunie, atpaziti, duplikati, gaida, eksportam, totalSum };
  }, [docs]);

  const recentDocs = useMemo(() =>
    [...docs].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()).slice(0, 5),
    [docs]
  );

  return (
    <div className="flex flex-col">
      <TopBar
        title="Pārskats"
        subtitle={`Laipni lūgti, ${currentUser?.name ?? ''}! Šeit ir jūsu dokumentu apstrādes kopsavilkums.`}
      />

      <div className="flex-1 p-6 space-y-6">
        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard title="Kopā dokumenti" value={stats.total} href="/dokumenti"
            color="text-gray-900 dark:text-gray-100" bgColor="bg-gray-100 dark:bg-gray-800"
            icon={<svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          />
          <StatCard title="Jaunie dokumenti" value={stats.jaunie} href="/dokumenti"
            color="text-blue-700 dark:text-blue-400" bgColor="bg-blue-50 dark:bg-blue-900/30"
            icon={<svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          />
          <StatCard title="Atpazīti" value={stats.atpaziti} href="/dokumenti"
            color="text-teal-700 dark:text-teal-400" bgColor="bg-teal-50 dark:bg-teal-900/30"
            icon={<svg className="w-5 h-5 text-teal-600 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatCard title="Iespēj. dublikāti" value={stats.duplikati} href="/dokumenti"
            color="text-brand-dark dark:text-brand-light" bgColor="bg-brand-pale dark:bg-brand-dark/20"
            description={stats.duplikati > 0 ? 'Nepieciešama pārbaude' : undefined}
            icon={<svg className="w-5 h-5 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
          />
          <StatCard title="Gaida pārbaudi" value={stats.gaida} href="/dokumenti"
            color="text-gray-700 dark:text-gray-300" bgColor="bg-gray-100 dark:bg-gray-800"
            icon={<svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          {currentUser?.role !== 'klients' && (
            <StatCard title="Gatavi eksportam" value={stats.eksportam} href="/eksports"
              color="text-green-700 dark:text-green-400" bgColor="bg-green-50 dark:bg-green-900/30"
              icon={<svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>}
            />
          )}
        </div>

        {/* Total value card */}
        <div className="bg-gradient-to-r from-brand-dark to-brand-mid rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm font-medium">Kopējā dokumentu vērtība</p>
              <p className="text-4xl font-bold mt-1">{formatCurrency(stats.totalSum)}</p>
              <p className="text-white/60 text-sm mt-1">{stats.total} dokumenti apstrādē</p>
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
              <svg className="w-8 h-8 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-6 ${currentUser?.role !== 'klients' ? 'lg:grid-cols-2' : ''}`}>
          {/* Recent documents */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Jaunākie dokumenti</h2>
              <Link href="/dokumenti" className="text-sm text-brand-mid font-medium hover:text-brand-dark transition-colors">
                Skatīt visus →
              </Link>
            </div>
            <div className="space-y-3">
              {recentDocs.map((doc) => (
                <Link key={doc.id} href={`/dokumenti/${doc.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                  <div className="w-9 h-9 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-brand-pale dark:group-hover:bg-brand-dark/20 transition-colors">
                    <svg className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-brand-dark dark:group-hover:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{doc.fileName}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{doc.clientName}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(doc.totalAmount)}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{doc.date}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          {currentUser?.role !== 'klients' && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Ātrās darbības</h2>
            <div className="space-y-3">
              <Link href="/augshupielade"
                className="flex items-center gap-3 p-3 rounded-xl bg-brand-pale dark:bg-brand-dark/20 hover:bg-brand-pale/70 dark:hover:bg-brand-dark/30 transition-colors">
                <div className="w-9 h-9 bg-brand-dark rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-dark dark:text-brand-light">Augšupielādēt dokumentu</p>
                  <p className="text-xs text-brand-mid dark:text-brand-light/70">PDF, JPG, PNG faili</p>
                </div>
              </Link>

              <Link href="/eksports"
                className="flex items-center gap-3 p-3 rounded-xl bg-brand-pale dark:bg-brand-dark/20 hover:bg-brand-pale/70 dark:hover:bg-brand-dark/30 transition-colors">
                <div className="w-9 h-9 bg-brand-mid rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-dark dark:text-brand-light">Eksportēt uz Jumis Pro</p>
                  <p className="text-xs text-brand-mid dark:text-brand-light/70">{stats.eksportam} dokumenti gatavi</p>
                </div>
              </Link>

              <Link href="/dokumenti"
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="w-9 h-9 bg-brand-dark rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Pārbaudīt dublikātus</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stats.duplikati} dokumenti prasa uzmanību</p>
                </div>
              </Link>

              <Link href="/klienti"
                className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-300">Klientu pārvaldība</p>
                  <p className="text-xs text-blue-700 dark:text-blue-400">5 aktīvi klienti</p>
                </div>
              </Link>
            </div>
          </div>
          )}
        </div>

        {/* Future Development */}
        {currentUser?.role !== 'klients' && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 bg-brand-pale dark:bg-brand-dark/20 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Nākotnes attīstība</h2>
              <p className="text-xs text-gray-400 dark:text-gray-500">Plānotās funkcijas nākamajos izstrādes posmos</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {futureItems.map((item) => (
              <div key={item.title} className={`rounded-xl border p-4 ${item.color} transition-all hover:shadow-sm`}>
                <div className="text-2xl mb-2">{item.icon}</div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">{item.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
                <div className="mt-3 flex items-center gap-1">
                  <span className="text-xs font-medium text-gray-400 bg-white/60 dark:bg-white/10 px-2 py-0.5 rounded-full">Plānots</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
