'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { PBDocument, User, Client, DocumentStatus } from '../types/types';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  documents: PBDocument[];
  clients: Client[];
  loading: boolean;
  addDocument: (doc: Omit<PBDocument, 'id' | 'uploadedAt'>) => Promise<PBDocument>;
  updateDocumentStatus: (id: string, status: DocumentStatus) => Promise<void>;
  updateDocument: (id: string, updates: Partial<PBDocument>) => Promise<void>;
  getDocumentById: (id: string) => PBDocument | undefined;
  getFilteredDocuments: () => PBDocument[];
  exportAllJson: () => void;
  refreshDocuments: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [documents, setDocuments] = useState<PBDocument[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  const currentUser: User | null = session?.user
    ? { id: session.user.id, name: session.user.name, email: session.user.email, role: session.user.role }
    : null;

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, clientsRes, usersRes] = await Promise.all([
        fetch('/api/documents'),
        fetch('/api/clients'),
        fetch('/api/users'),
      ]);
      if (docsRes.ok) setDocuments(await docsRes.json());
      if (clientsRes.ok) setClients(await clientsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch (err) {
      console.error('Neizdevās ielādēt datus:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) loadAll();
  }, [session, loadAll]);

  // Ping to update lastSeenAt every 2 minutes
  useEffect(() => {
    if (!session) return;
    const ping = () => fetch('/api/auth/ping', { method: 'POST' }).catch(() => {});
    ping();
    const interval = setInterval(ping, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [session]);

  const refreshDocuments = useCallback(async () => {
    const res = await fetch('/api/documents');
    if (res.ok) setDocuments(await res.json());
  }, []);

  const addDocument = useCallback(async (doc: Omit<PBDocument, 'id' | 'uploadedAt'>): Promise<PBDocument> => {
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc),
    });
    if (!res.ok) throw new Error('Neizdevās pievienot dokumentu');
    const created: PBDocument = await res.json();
    setDocuments((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateDocumentStatus = useCallback(async (id: string, status: DocumentStatus) => {
    const res = await fetch(`/api/documents/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        changedById: currentUser?.id ?? 'unknown',
        changedByName: currentUser?.name ?? 'Unknown',
      }),
    });
    if (!res.ok) throw new Error('Neizdevās mainīt statusu');
    setDocuments((prev) => prev.map((d) => d.id === id ? { ...d, status } : d));
  }, [currentUser]);

  const updateDocument = useCallback(async (id: string, updates: Partial<PBDocument>) => {
    const res = await fetch(`/api/documents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Neizdevās atjaunināt dokumentu');
    const updated: PBDocument = await res.json();
    setDocuments((prev) => prev.map((d) => d.id === id ? updated : d));
  }, []);

  const getDocumentById = useCallback(
    (id: string) => documents.find((d) => d.id === id),
    [documents]
  );

  const getFilteredDocuments = useCallback(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin' || currentUser.role === 'menedzers') return documents;
    if (currentUser.role === 'darbinieks') {
      return documents.filter((d) => d.assignedAccountantId === currentUser.id);
    }
    return documents;
  }, [currentUser, documents]);

  const exportAllJson = useCallback(() => {
    const filtered = getFilteredDocuments();
    const data = {
      versija: '1.0',
      eksporta_datums: new Date().toISOString(),
      eksportetajs: currentUser?.name ?? '',
      dokumenti_skaits: filtered.length,
      dokumenti: filtered,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pb_finanses_visi_dokumenti_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [getFilteredDocuments, currentUser]);

  return (
    <AppContext.Provider value={{
      currentUser, users, documents, clients, loading,
      addDocument, updateDocumentStatus, updateDocument,
      getDocumentById, getFilteredDocuments, exportAllJson, refreshDocuments,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
