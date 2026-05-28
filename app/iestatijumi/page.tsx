'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import TopBar from '../../components/layout/TopBar';
import Modal from '../../components/ui/Modal';
import { useApp } from '../../context/AppContext';
import { ROLE_LABELS, UserRole } from '../../types/types';

const integrationItems = [
  { name: 'Jumis Pro API', desc: 'Tiešā savienojuma konfigurācija ar Jumis Pro grāmatvedības sistēmu', status: 'Plānots', icon: '⚡' },
  { name: 'OneDrive sinhronizācija', desc: 'Automātiska dokumentu ielāde no OneDrive mapēm', status: 'Plānots', icon: '☁️' },
  { name: 'OCR / AI dzinējs', desc: 'Mākslīgā intelekta dokumentu atpazīšana (Google Vision, AWS Textract)', status: 'Plānots', icon: '🤖' },
  { name: 'E-pasta paziņojumi', desc: 'SMTP konfigurācija automātiskiem e-pasta paziņojumiem', status: 'Plānots', icon: '✉️' },
  { name: 'Lursoft API', desc: 'Latvijas uzņēmumu reģistra datu integrācija', status: 'Plānots', icon: '🔍' },
];

export default function IestatijumiPage() {
  const { data: session } = useSession();
  const { refreshDocuments } = useApp();
  const user = session?.user;
  const canManageTestData = user?.role === 'admin' || user?.role === 'menedzers';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  // Testa dati state
  const [clearModal, setClearModal] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);
  const [clearError, setClearError] = useState('');
  const [clearSuccess, setClearSuccess] = useState(false);
  const [clearStats, setClearStats] = useState<{ deletedDocuments: number } | null>(null);

  const handleClearDocuments = async () => {
    setClearLoading(true);
    setClearError('');
    try {
      const res = await fetch('/api/admin/clear-demo-documents', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Kļūda');
      setClearStats({ deletedDocuments: data.deletedDocuments });
      setClearSuccess(true);
      setClearModal(false);
      await refreshDocuments();
    } catch (err) {
      setClearError(err instanceof Error ? err.message : 'Neizdevās notīrīt dokumentus. Lūdzu, mēģiniet vēlreiz.');
    } finally {
      setClearLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess(false);

    if (newPassword !== confirmPassword) {
      setPwError('Jaunās paroles nesakrīt');
      return;
    }
    if (newPassword.length < 6) {
      setPwError('Parolei jābūt vismaz 6 simboliem');
      return;
    }

    setPwLoading(true);
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    setPwLoading(false);

    if (!res.ok) {
      const d = await res.json();
      setPwError(d.error ?? 'Kļūda');
    } else {
      setPwSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="flex flex-col">
      <TopBar title="Iestatījumi" subtitle="Sistēmas konfigurācija un preferences" />

      <div className="flex-1 p-6 space-y-5 max-w-3xl">
        {/* Current user info */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Aktīvais konts</h3>
          {user ? (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-dark rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">{user.name?.charAt(0)}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{user.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                <span className="inline-block mt-1 text-xs font-medium bg-brand-pale text-brand-dark dark:bg-brand-dark/20 dark:text-brand-light px-2 py-0.5 rounded-full">
                  {ROLE_LABELS[user.role as UserRole]}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Nav pieteicies</p>
          )}
        </div>

        {/* Change password */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Mainīt paroli</h3>
          <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Pašreizējā parole
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Jaunā parole
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Apstiprināt jauno paroli
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all"
              />
            </div>

            {pwError && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-3 py-2.5">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {pwError}
              </div>
            )}
            {pwSuccess && (
              <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-xl px-3 py-2.5">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Parole veiksmīgi nomainīta!
              </div>
            )}

            <button
              type="submit"
              disabled={pwLoading}
              className="px-5 py-2.5 bg-brand-dark text-white text-sm font-semibold rounded-xl hover:bg-brand-mid transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {pwLoading ? 'Saglabā...' : 'Mainīt paroli'}
            </button>
          </form>
        </div>

        {/* System info */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Par sistēmu</h3>
          <div className="space-y-3">
            {[
              ['Versija', 'MVP v0.2.0'],
              ['Izstrādes posms', 'Prototips / Demo'],
              ['Tehnoloģijas', 'Next.js 14, Prisma, Neon PostgreSQL'],
              ['Autentifikācija', 'NextAuth.js (e-pasts + parole)'],
              ['Izstrādāts', '2024'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</span>
                <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testa dati — visible only to admin / menedzers */}
        {canManageTestData && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Testa dati</h3>
              <span className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">Tikai admin / menedžers</span>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
              Notīriet demo dokumentus un sāciet darbu ar reāliem datiem.
              Lietotāji, klienti, uzņēmumi un darbinieki netiks dzēsti.
            </p>

            {clearSuccess && clearStats && (
              <div className="flex items-start gap-2 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-xl px-4 py-3 border border-green-100 dark:border-green-800 mb-4">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-semibold">Demo dokumenti veiksmīgi notīrīti.</p>
                  <p className="text-xs mt-0.5">
                    Dzēsti {clearStats.deletedDocuments} dokumenti. Varat sākt augšupielādēt jaunus dokumentus.
                  </p>
                </div>
              </div>
            )}

            {clearError && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-4 py-3 border border-red-100 dark:border-red-800 mb-4">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {clearError}
              </div>
            )}

            <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800">
              <div className="w-9 h-9 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">Notīrīt demo dokumentus</p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                  Dzēš visus dokumentus, to laukus un statusa vēsturi. Neatgriezeniski.
                </p>
              </div>
              <button
                onClick={() => { setClearError(''); setClearModal(true); }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors flex-shrink-0"
              >
                Notīrīt
              </button>
            </div>
          </div>
        )}

        {/* Integrations */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Plānotās integrācijas</h3>
            <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">Nākotnes izstrāde</span>
          </div>
          <div className="space-y-3">
            {integrationItems.map((item) => (
              <div key={item.name} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <span className="text-xl flex-shrink-0 mt-0.5">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.name}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                <span className="text-xs text-gray-400 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 px-2 py-1 rounded-lg font-medium flex-shrink-0">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirm modal */}
      <Modal isOpen={clearModal} onClose={() => setClearModal(false)} title="Vai tiešām notīrīt demo dokumentus?">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            Šī darbība dzēsīs visus dokumentus, to atpazītos laukus un statusu vēsturi.
            Lietotāji, klienti, uzņēmumi un darbinieki <strong>netiks dzēsti</strong>.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl px-4 py-3 text-xs text-amber-700 dark:text-amber-400">
            Šo darbību nevar atcelt. Visi dokumentu dati tiks neatgriezeniski dzēsti.
          </div>
          {clearError && (
            <p className="text-sm text-red-600 dark:text-red-400">{clearError}</p>
          )}
          <div className="flex gap-3 justify-end pt-1">
            <button
              onClick={() => setClearModal(false)}
              disabled={clearLoading}
              className="px-4 py-2.5 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Atcelt
            </button>
            <button
              onClick={handleClearDocuments}
              disabled={clearLoading}
              className="px-4 py-2.5 text-sm bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {clearLoading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Notīra...
                </>
              ) : 'Notīrīt dokumentus'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
