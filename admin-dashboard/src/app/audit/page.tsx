'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { apiGet, ApiError } from '@/lib/api';

type AuditLog = {
  id: string;
  actor: { email: string; displayName: string; role: string };
  action: string;
  entityType: string;
  entityId: string;
  beforeData: unknown;
  afterData: unknown;
  reason: string | null;
  createdAt: string;
};

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : 'The API is unavailable. Check the backend connection.';
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setLogs(await apiGet<AuditLog[]>('/audit-logs?limit=200'));
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17365D]">AD-32 Audit Logs</h1>
          <p className="mt-1 text-xs text-[#5B6573]">Immutable catalog, pricing, warehouse and inventory changes from the API.</p>
        </div>
        <button onClick={() => void load()} className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs font-semibold">Refresh</button>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}
      <div className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
        {loading ? <p className="p-6 text-sm text-[#5B6573]">Loading audit records from API…</p> : (
          <table className="w-full text-xs">
            <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>
              <th className="p-3 text-start">Timestamp</th><th className="p-3 text-start">Actor</th><th className="p-3 text-start">Action</th><th className="p-3 text-start">Entity</th><th className="p-3 text-start">Before → After</th><th className="p-3 text-start">Reason</th>
            </tr></thead>
            <tbody className="divide-y divide-[#D8E0EA]">
              {logs.map((log) => <tr key={log.id}>
                <td className="whitespace-nowrap p-3 font-mono">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="p-3">{log.actor.displayName}<div className="text-[#5B6573]">{log.actor.email} · {log.actor.role}</div></td>
                <td className="whitespace-nowrap p-3 font-mono font-semibold text-[#17365D]">{log.action}</td>
                <td className="p-3">{log.entityType}<div className="font-mono text-[#5B6573]">{log.entityId}</div></td>
                <td className="max-w-sm p-3"><div className="break-all">{JSON.stringify(log.beforeData ?? '—')}</div><div className="break-all font-semibold">{JSON.stringify(log.afterData ?? '—')}</div></td>
                <td className="p-3">{log.reason ?? '—'}</td>
              </tr>)}
              {!logs.length && <tr><td colSpan={6} className="p-6 text-center text-[#5B6573]">No audit records have been written yet.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
