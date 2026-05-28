'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import TopBar from '../../components/layout/TopBar';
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
  const user = session?.user;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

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
    </div>
  );
}
