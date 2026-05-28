'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import TopBar from '../../components/layout/TopBar';
import { ROLE_LABELS, UserRole } from '../../types/types';

interface UserRow { id: string; name: string; email: string; role: UserRole; }
interface FormState { name: string; email: string; password: string; role: UserRole; }
const EMPTY_FORM: FormState = { name: '', email: '', password: '', role: 'darbinieks' };

const ROLE_COLORS: Record<UserRole, string> = {
  admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  menedzers: 'bg-brand-pale text-brand-dark dark:bg-brand-dark/20 dark:text-brand-light',
  darbinieks: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  klients: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
};

export default function LietotajiPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const myRole = session?.user?.role as UserRole | undefined;
  const myId = session?.user?.id;

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const canManage = myRole === 'admin' || myRole === 'menedzers';

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/users');
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!canManage) { router.replace('/'); return; }
    fetchUsers();
  }, [canManage, fetchUsers, router]);

  if (!canManage) return null;

  const availableRoles: UserRole[] = myRole === 'admin'
    ? ['admin', 'menedzers', 'darbinieks', 'klients']
    : ['darbinieks'];

  // Managers only see darbinieks in the list (admins see all)
  const visibleUsers = myRole === 'admin'
    ? users
    : users.filter((u) => u.role === 'darbinieks' || u.id === myId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setSubmitting(false);
    if (!res.ok) { setError((await res.json()).error ?? 'Kļūda'); return; }
    const created: UserRow = await res.json();
    setUsers((prev) => [...prev, created]);
    setShowCreate(false);
    setForm(EMPTY_FORM);
  };

  const handleEdit = async (id: string) => {
    setError('');
    setSubmitting(true);
    const res = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    setSubmitting(false);
    if (!res.ok) { setError((await res.json()).error ?? 'Kļūda'); return; }
    const updated: UserRow = await res.json();
    setUsers((prev) => prev.map((u) => u.id === id ? updated : u));
    setEditId(null);
    setEditForm({});
  };

  const handleDelete = async (id: string) => {
    setError('');
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (!res.ok) { setError((await res.json()).error ?? 'Kļūda'); }
    else setUsers((prev) => prev.filter((u) => u.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <div className="flex flex-col">
      <TopBar
        title="Lietotāji"
        subtitle={myRole === 'admin' ? 'Pārvaldiet visus sistēmas lietotājus' : 'Pārvaldiet darbinieku kontus'}
        actions={
          <button
            onClick={() => { setShowCreate(true); setError(''); setForm(EMPTY_FORM); }}
            className="flex items-center gap-2 px-4 py-2 bg-brand-dark text-white text-sm font-medium rounded-xl hover:bg-brand-mid transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Jauns darbinieks
          </button>
        }
      />

      <div className="flex-1 p-6 max-w-3xl space-y-4">
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-xl px-4 py-3">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
            <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Create form */}
        {showCreate && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-brand-light/40 dark:border-brand-dark/60 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4">Jauns darbinieks</h3>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Vārds Uzvārds</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                  placeholder="Jānis Bērziņš"
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">E-pasts</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required
                  placeholder="janis@pbfinanses.lv"
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Parole</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100" />
              </div>
              {myRole === 'admin' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">Loma</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100">
                    {availableRoles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                </div>
              )}
              <div className="col-span-2 flex gap-2 justify-end pt-1">
                <button type="button" onClick={() => { setShowCreate(false); setError(''); }}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  Atcelt
                </button>
                <button type="submit" disabled={submitting}
                  className="px-4 py-2 text-sm bg-brand-dark text-white rounded-xl hover:bg-brand-mid transition-colors disabled:opacity-60 flex items-center gap-2">
                  {submitting && <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
                  {submitting ? 'Veido...' : 'Izveidot'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Users list */}
        {loading ? (
          <div className="text-center py-12 text-sm text-gray-400 dark:text-gray-500">Ielādē...</div>
        ) : (
          <div className="space-y-2">
            {visibleUsers.length === 0 && (
              <div className="text-center py-12 text-sm text-gray-400 dark:text-gray-500">Nav lietotāju</div>
            )}
            {visibleUsers.map((user) => (
              <div key={user.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                {editId === user.id ? (
                  <div className="p-4">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Rediģēt: {user.name}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Vārds</label>
                        <input defaultValue={user.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">E-pasts</label>
                        <input defaultValue={user.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Jauna parole (neobligāti)</label>
                        <input type="password" placeholder="••••••••" onChange={(e) => setEditForm({ ...editForm, password: e.target.value || undefined })}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100" />
                      </div>
                      {myRole === 'admin' && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Loma</label>
                          <select defaultValue={user.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value as UserRole })}
                            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-light bg-white dark:bg-gray-800 dark:text-gray-100">
                            {availableRoles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                          </select>
                        </div>
                      )}
                      <div className="col-span-2 flex gap-2 justify-end">
                        <button onClick={() => { setEditId(null); setEditForm({}); setError(''); }}
                          className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          Atcelt
                        </button>
                        <button onClick={() => handleEdit(user.id)} disabled={submitting}
                          className="px-4 py-2 text-sm bg-brand-dark text-white rounded-xl hover:bg-brand-mid transition-colors disabled:opacity-60 flex items-center gap-2">
                          {submitting && <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
                          {submitting ? 'Saglabā...' : 'Saglabāt'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-brand-dark flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">{user.name.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{user.name}</p>
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-md ${ROLE_COLORS[user.role]}`}>
                            {ROLE_LABELS[user.role]}
                          </span>
                          {user.id === myId && (
                            <span className="text-xs text-gray-400 dark:text-gray-500">(jūs)</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{user.email}</p>
                      </div>
                    </div>

                    {user.id !== myId && (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {deleteConfirm === user.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Dzēst?</span>
                            <button onClick={() => handleDelete(user.id)}
                              className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium">
                              Jā, dzēst
                            </button>
                            <button onClick={() => setDeleteConfirm(null)}
                              className="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                              Nē
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => { setEditId(user.id); setEditForm({}); setError(''); }}
                              title="Rediģēt"
                              className="w-8 h-8 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700 text-gray-400 hover:text-brand-dark hover:border-brand-light dark:hover:border-brand-dark transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => { setDeleteConfirm(user.id); setError(''); }}
                              title="Dzēst"
                              className="w-8 h-8 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700 text-gray-400 hover:text-red-500 hover:border-red-300 dark:hover:border-red-700 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
