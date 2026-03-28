import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { getTickets } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface TicketItem {
  id: string;
  category?: string;
  resourceId?: string;
  location?: string;
  priority?: string;
  description?: string;
  status?: string;
  assignedTechnicianUserId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function CompletedTasks() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getTickets();
        const all = Array.isArray(data) ? data : [];
        setTickets(
          all.filter(
            (t: TicketItem) =>
              t.assignedTechnicianUserId === user?.id &&
              (t.status === 'RESOLVED' || t.status === 'CLOSED')
          )
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const stats = useMemo(() => {
    const closed = tickets.filter((t) => t.status === 'CLOSED').length;
    const resolved = tickets.filter((t) => t.status === 'RESOLVED').length;
    return { total: tickets.length, closed, resolved };
  }, [tickets]);

  if (user?.role !== 'technician') {
    return <p className="text-sm text-gray-500">Only technicians can access this page.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Completed Tasks</h1>
        <p className="mt-1 text-sm text-gray-500">Tickets you completed or officially closed.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Total Completed</p>
          <p className="mt-1 text-2xl font-semibold text-gray-800">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Resolved</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{stats.resolved}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Closed</p>
          <p className="mt-1 text-2xl font-semibold text-slate-700">{stats.closed}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3">
          <h2 className="text-lg font-semibold text-gray-700">Task History</h2>
        </div>
        {loading ? (
          <p className="px-4 py-4 text-sm text-gray-500">Loading completed tasks...</p>
        ) : tickets.length === 0 ? (
          <p className="px-4 py-4 text-sm text-gray-500">No completed tasks yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Ticket</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Resource / Location</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Priority</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Updated</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{t.category || 'Ticket'}</p>
                      <p className="text-xs text-gray-500">ID: {t.id}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <p>{t.resourceId || '--'}</p>
                      <p className="text-xs text-gray-500">{t.location || '--'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {t.priority || 'MEDIUM'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          t.status === 'CLOSED'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {t.updatedAt ? format(new Date(t.updatedAt), 'MMM dd, yyyy HH:mm') : '--'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

