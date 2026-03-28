import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import {
  getNotifications,
  getTickets,
  markNotificationRead,
  updateTicketStatus,
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface TicketItem {
  id: string;
  createdByUserId?: string;
  resourceId?: string;
  location?: string;
  category?: string;
  description?: string;
  priority?: string;
  preferredContact?: string;
  status?: string;
  assignedTechnicianUserId?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt?: string;
}

export default function AssignedTickets() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    try {
      return localStorage.getItem('tech-assigned-notify-enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [recentNotifications, setRecentNotifications] = useState<NotificationItem[]>([]);
  const [lastNotifCount, setLastNotifCount] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getTickets();
      const all = Array.isArray(data) ? data : [];
      setTickets(all.filter((t: TicketItem) => t.assignedTechnicianUserId === user?.id));
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = async (showToastForNew = false) => {
    if (!user?.id) return;
    try {
      const data = await getNotifications(user.id);
      const list = Array.isArray(data) ? (data as NotificationItem[]) : [];
      const unread = list.filter((n) => !n.read);
      setRecentNotifications(list.slice(0, 5));

      if (notificationsEnabled && showToastForNew && unread.length > lastNotifCount) {
        const latest = unread[0];
        toast.success(latest?.title || 'You have a new notification');
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          new Notification(latest?.title || 'New notification', { body: latest?.message || '' });
        }
      }
      setLastNotifCount(unread.length);
    } catch {
      // optional background poll, ignore failures
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    loadNotifications(false);
    const timer = setInterval(() => loadNotifications(true), 20000);
    return () => clearInterval(timer);
  }, [user?.id, notificationsEnabled, lastNotifCount]);

  const update = async (id: string, status: 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED') => {
    try {
      setUpdatingId(id);
      await updateTicketStatus(id, { status });
      toast.success('Ticket updated');
      await load();
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleNotifications = async () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    try {
      localStorage.setItem('tech-assigned-notify-enabled', String(next));
    } catch {
      // ignore
    }
    if (
      next &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      await Notification.requestPermission();
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      setRecentNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {
      toast.error('Failed to mark notification as read');
    }
  };

  const statusPill = (status?: string) => {
    const s = (status || 'UNKNOWN').toUpperCase();
    const styles: Record<string, string> = {
      OPEN: 'bg-amber-100 text-amber-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      RESOLVED: 'bg-emerald-100 text-emerald-800',
      CLOSED: 'bg-slate-200 text-slate-700',
    };
    return (
      <span
        className={`rounded-full px-2 py-1 text-xs font-semibold ${
          styles[s] || 'bg-gray-100 text-gray-700'
        }`}
      >
        {s.replace('_', ' ')}
      </span>
    );
  };

  if (user?.role !== 'technician') {
    return <p className="text-sm text-gray-500">Only technicians can access this page.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">My Assigned Tickets</h1>
        <button
          type="button"
          onClick={toggleNotifications}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            notificationsEnabled
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {notificationsEnabled ? 'Notifications ON' : 'Notifications OFF'}
        </button>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-700">Recent Notifications</h2>
        {recentNotifications.length === 0 ? (
          <p className="text-sm text-gray-500">No recent notifications.</p>
        ) : (
          <div className="space-y-2">
            {recentNotifications.map((n) => (
              <div key={n.id} className="flex items-start justify-between rounded-lg bg-gray-50 px-3 py-2">
                <div>
                  <p className="text-sm font-semibold text-gray-700">{n.title}</p>
                  <p className="text-xs text-gray-500">{n.message}</p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    {n.createdAt ? format(new Date(n.createdAt), 'MMM dd, yyyy HH:mm') : ''}
                  </p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markAsRead(n.id)}
                    className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading assigned tickets...</p>
      ) : tickets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500">
          No tickets are assigned to you yet.
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold text-gray-800">{t.category || 'Incident Ticket'}</p>
                  <p className="text-xs text-gray-500">Ticket ID: {t.id}</p>
                </div>
                <div className="flex items-center gap-2">
                  {statusPill(t.status)}
                  <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                    {t.priority || 'MEDIUM'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 text-sm text-gray-600 md:grid-cols-2">
                <p>
                  <span className="font-medium text-gray-700">Resource ID:</span> {t.resourceId || '--'}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Location:</span> {t.location || '--'}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Raised By:</span> {t.createdByUserId || '--'}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Contact:</span> {t.preferredContact || '--'}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Created:</span>{' '}
                  {t.createdAt ? format(new Date(t.createdAt), 'MMM dd, yyyy HH:mm') : '--'}
                </p>
                <p>
                  <span className="font-medium text-gray-700">Updated:</span>{' '}
                  {t.updatedAt ? format(new Date(t.updatedAt), 'MMM dd, yyyy HH:mm') : '--'}
                </p>
              </div>

              <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <span className="font-medium text-gray-800">Description:</span> {t.description || '-'}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => update(t.id, 'IN_PROGRESS')}
                  disabled={updatingId === t.id}
                  className="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {updatingId === t.id ? 'Updating...' : 'Start Work'}
                </button>
                <button
                  type="button"
                  onClick={() => update(t.id, 'RESOLVED')}
                  disabled={updatingId === t.id}
                  className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  Mark Resolved
                </button>
                <button
                  type="button"
                  onClick={() => update(t.id, 'CLOSED')}
                  disabled={updatingId === t.id}
                  className="rounded bg-slate-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  Close Ticket
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

