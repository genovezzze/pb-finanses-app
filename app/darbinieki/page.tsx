'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import TopBar from '../../components/layout/TopBar';
import AccessDenied from '../../components/ui/AccessDenied';
import { UserRole } from '../../types/types';

type Worker = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  lastSeenAt: string | null;
};

function getOnlineStatus(lastSeenAt: string | null): { label: string; color: string; dot: string } {
  if (!lastSeenAt) return { label: 'Nav pierakstījies', color: 'text-gray-400', dot: 'bg-gray-300 dark:bg-gray-600' };
  const diff = Date.now() - new Date(lastSeenAt).getTime();
  const minutes = diff / 60000;
  if (minutes < 5) return { label: 'Tiešsaistē', color: 'text-green-600 dark:text-green-400', dot: 'bg-green-500' };
  if (minutes < 60) return { label: `${Math.floor(minutes)} min. atpakaļ`, color: 'text-amber-500 dark:text-amber-400', dot: 'bg-amber-400' };
  const hours = diff / 3600000;
  if (hours < 24) return { label: `${Math.floor(hours)} st. atpakaļ`, color: 'text-gray-400', dot: 'bg-gray-400 dark:bg-gray-500' };
  const days = Math.floor(diff / 86400000);
  return { label: `${days} d. atpakaļ`, color: 'text-gray-400', dot: 'bg-gray-300 dark:bg-gray-600' };
}

export default function DarbiniekiPage() {
  const { data: session } = useSession();
  const role = session?.user?.role as UserRole | undefined;

  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);

  // Create form
  const [showForm, setShowForm] = useState(false);
  const [wName, setWName] = useState('');
  const [wEmail, setWEmail] = useState('');
  const [wPassword, setWPassword] = useState('');
  const [wLoading, setWLoading] = useState(false);
  const [wError, setWError] = useState('');

  // Delete confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const all: Worker[] = await res.json();
        setWorkers(all.filter((u) => u.role === 'darbinieks'));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) loadWorkers();
  }, [session, loadWorkers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setWError('');
    setWLoading(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: wName, email: wEmail, password: wPassword, role: 'darbinieks' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Kļūda');
      setWorkers((prev) => [...prev, { ...data, lastSeenAt: null }]);
      setWName(''); setWEmail(''); setWPassword('');
      setShowForm(false);
      showToast(`Darbinieks "${data.name}" veiksmīgi pievienots!`);
    } catch (err) {
      setWError(err instanceof Error ? err.message : 'Kļūda');
    } finally {
      setWLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      const res = await fetch(`/api/users/${deleteId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Kļūda');
      setWorkers((prev) => prev.filter((w) => w.id !== deleteId));
      setDeleteId(null);
      showToast('Darbinieks dzēsts.');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Kļūda');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (session && role !== 'admin' && role !== 'menedzers') {
    return (
      <div className="flex flex-col">
        <TopBar title="Darbinieki" subtitle="" />
        <AccessDenied message="Nav piekļuves darbinieku pārvaldībai." />
      </div>
    );
  }

  const deleteTarget = workers.find((w) => w.id === deleteId);

  return (
    <div className="flex flex-col">
      <TopBar
        title="Darbinieki"
        subtitle={`${workers.length} darbinieki sistēmā`}
      />

      <div className="flex-1 p-6 max-w-4xl space-y-5">

        {/* Toast */}
        {toast && (
          <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-brand-dark text-white px-4 py-3 rounded-2xl shadow-xl text-sm font-medium animate-fade-in">
            <svg className="w-4 h-4 text-green-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {toast}
          </div>
        )}

        {/* Header card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Grāmatvežu komanda</h2>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                Pārvaldiet darbiniekus — pievienojiet, skatiet aktivitāti un dzēsiet kontus
              </p>
            </div>
            <button
              onClick={() => { setShowForm((v) => !v); setWError(''); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-brand-dark text-white text-sm font-semibold rounded-xl hover:bg-brand-mid transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Pievienot darbinieku
            </button>
          </div>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-brand-light dark:border-brand-mid/40 p-5">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
              <div className="w-5 h-5 bg-brand-pale dark:bg-brand-dark/20 rounded-md flex items-center justify-center">
                <svg className="w-3 h-3 text-brand-dark dark:text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              Jauns darbinieks
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                    Vārds Uzvārds
                  </label>
                  <input
                    type="text"
                    value={wName}
                    onChange={(e) => setWName(e.target.value)}
                    placeholder="Piem. Jānis Bērziņš"
                    required
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                    E-pasta adrese
                  </label>
                  <input
                    type="email"
                    value={wEmail}
                    onChange={(e) => setWEmail(e.target.value)}
                    placeholder="janis@pbfinanses.lv"
                    required
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all"
                  />
                </div>
              </div>
              <div className="sm:max-w-xs">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  Parole
                </label>
                <input
                  type="password"
                  value={wPassword}
                  onChange={(e) => setWPassword(e.target.value)}
                  placeholder="Vismaz 6 simboli"
                  required
                  minLength={6}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100 transition-all"
                />
              </div>

              {wError && (
                <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-3 py-2.5 border border-red-100 dark:border-red-800">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {wError}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={wLoading}
                  className="px-5 py-2.5 bg-brand-dark text-white text-sm font-semibold rounded-xl hover:bg-brand-mid transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {wLoading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Izveido...
                    </>
                  ) : 'Izveidot kontu'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setWError(''); }}
                  className="px-5 py-2.5 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Atcelt
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Workers list */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card border border-gray-100 dark:border-gray-800 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <svg className="w-6 h-6 animate-spin text-brand-mid" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : workers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <div className="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-3">
                <svg className="w-7 h-7 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Nav darbinieku</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Pievienojiet pirmo grāmatvedi ar pogu augstāk</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 dark:divide-gray-800">
              {/* Table header */}
              <div className="grid grid-cols-12 px-5 py-3 bg-gray-50 dark:bg-gray-800/60">
                <div className="col-span-5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Darbinieks</div>
                <div className="col-span-4 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">E-pasts</div>
                <div className="col-span-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Statuss</div>
                <div className="col-span-1" />
              </div>

              {workers.map((w) => {
                const status = getOnlineStatus(w.lastSeenAt);
                return (
                  <div key={w.id} className="grid grid-cols-12 items-center px-5 py-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    {/* Name + avatar */}
                    <div className="col-span-5 flex items-center gap-3">
                      <div className="relative flex-shrink-0">
                        <div className="w-9 h-9 rounded-xl bg-brand-dark flex items-center justify-center">
                          <span className="text-white text-sm font-bold">{w.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-900 ${status.dot}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{w.name}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">Grāmatvedis</p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="col-span-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{w.email}</p>
                    </div>

                    {/* Online status */}
                    <div className="col-span-2">
                      <span className={`text-xs font-medium ${status.color}`}>{status.label}</span>
                    </div>

                    {/* Delete */}
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => { setDeleteId(w.id); setDeleteError(''); }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Dzēst darbinieku"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">Dzēst darbinieku?</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{deleteTarget?.name}</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
              Šī darbība neatgriezeniski dzēsīs lietotāja kontu. Ja darbiniekam ir piesaistīti dokumenti — dzēšana tiks bloķēta.
            </p>

            {deleteError && (
              <div className="flex items-start gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-3 py-2.5 border border-red-100 dark:border-red-800 mb-4">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {deleteError}
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => { setDeleteId(null); setDeleteError(''); }}
                disabled={deleteLoading}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Atcelt
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Dzēš...
                  </>
                ) : 'Dzēst'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
