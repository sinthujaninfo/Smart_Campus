import { useEffect, useMemo, useState } from 'react';
import { getBookings, getTickets } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface ItemWithStatus {
  id: string;
  status?: string;
}

function toChartRows(
  stats: Record<string, number>,
  palette: Record<string, string>
): Array<{ label: string; value: number; width: number; color: string }> {
  const total = Math.max(Object.values(stats).reduce((sum, value) => sum + value, 0), 1);
  return Object.entries(stats).map(([label, value]) => ({
    label,
    value,
    width: Math.round((value / total) * 100),
    color: palette[label] || 'bg-slate-300',
  }));
}

function BarChartCard({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; value: number; width: number; color: string }>;
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-700">{title}</h2>
      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
              <span>{row.label}</span>
              <span>{row.value}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${row.color}`}
                style={{ width: `${row.width}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<ItemWithStatus[]>([]);
  const [tickets, setTickets] = useState<ItemWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [b, t] = await Promise.all([getBookings({ adminView: true }), getTickets()]);
        setBookings(Array.isArray(b) ? b : []);
        setTickets(Array.isArray(t) ? t : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const bookingStats = useMemo(() => {
    return {
      approved: bookings.filter((b) => b.status === 'APPROVED').length,
      pending: bookings.filter((b) => b.status === 'PENDING').length,
      rejected: bookings.filter((b) => b.status === 'REJECTED').length,
    };
  }, [bookings]);

  const ticketStats = useMemo(() => {
    return {
      open: tickets.filter((t) => t.status === 'OPEN').length,
      inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
      resolved: tickets.filter((t) => t.status === 'RESOLVED').length,
      closed: tickets.filter((t) => t.status === 'CLOSED').length,
    };
  }, [tickets]);

  const bookingChartRows = useMemo(
    () =>
      toChartRows(bookingStats, {
        approved: 'bg-emerald-500',
        pending: 'bg-amber-500',
        rejected: 'bg-rose-500',
      }),
    [bookingStats]
  );

  const ticketChartRows = useMemo(
    () =>
      toChartRows(ticketStats, {
        open: 'bg-blue-500',
        inProgress: 'bg-indigo-500',
        resolved: 'bg-emerald-500',
        closed: 'bg-slate-500',
      }),
    [ticketStats]
  );

  const exportReportAsPdf = async () => {
    try {
      setExporting(true);
      const { default: JsPDF } = await import('jspdf');
      const doc = new JsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      let y = 18;

      const addLine = (label: string, value: string | number) => {
        if (y > pageHeight - 15) {
          doc.addPage();
          y = 16;
        }
        doc.setFont('helvetica', 'bold');
        doc.text(`${label}:`, 14, y);
        doc.setFont('helvetica', 'normal');
        doc.text(String(value), 78, y);
        y += 7;
      };

      doc.setFontSize(18);
      doc.text('Campus Hub - Reports Summary', pageWidth / 2, y, { align: 'center' });
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, y, { align: 'center' });
      doc.setTextColor(0, 0, 0);
      y += 10;

      doc.setFontSize(12);
      doc.text('KPI Snapshot', 14, y);
      y += 8;
      addLine('Total Bookings', bookings.length);
      addLine('Approved Bookings', bookingStats.approved);
      addLine('Pending Bookings', bookingStats.pending);
      addLine('Rejected Bookings', bookingStats.rejected);
      addLine('Total Tickets', tickets.length);
      addLine('Open Tickets', ticketStats.open);
      addLine('In Progress Tickets', ticketStats.inProgress);
      addLine('Resolved Tickets', ticketStats.resolved);
      addLine('Closed Tickets', ticketStats.closed);

      y += 4;
      doc.text('Booking Status Distribution', 14, y);
      y += 8;
      bookingChartRows.forEach((row) => addLine(`${row.label} (${row.width}%)`, row.value));

      y += 4;
      doc.text('Ticket Status Distribution', 14, y);
      y += 8;
      ticketChartRows.forEach((row) => addLine(`${row.label} (${row.width}%)`, row.value));

      doc.save(`reports_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('Report exported as PDF');
    } catch (error) {
      console.error('Report PDF export failed:', error);
      toast.error('Failed to export PDF');
    } finally {
      setExporting(false);
    }
  };

  if (user?.role !== 'administrator') {
    return <p className="text-sm text-gray-500">Only admin can access reports.</p>;
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading reports...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
        <button
          type="button"
          onClick={exportReportAsPdf}
          disabled={exporting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {exporting ? 'Exporting...' : 'Export PDF'}
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Total Bookings</p>
          <p className="mt-1 text-2xl font-semibold text-gray-800">{bookings.length}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Approved Bookings</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{bookingStats.approved}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Total Tickets</p>
          <p className="mt-1 text-2xl font-semibold text-gray-800">{tickets.length}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-gray-500">Resolved Tickets</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{ticketStats.resolved}</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <BarChartCard title="Booking Status (Graph View)" rows={bookingChartRows} />
        <BarChartCard title="Ticket Status (Graph View)" rows={ticketChartRows} />
      </div>
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-700">Overall Distribution</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">Bookings</p>
            <div className="h-4 overflow-hidden rounded-full bg-gray-100">
              <div className="flex h-full w-full">
                {bookingChartRows.map((row) => (
                  <div key={row.label} className={row.color} style={{ width: `${row.width}%` }} />
                ))}
              </div>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">Tickets</p>
            <div className="h-4 overflow-hidden rounded-full bg-gray-100">
              <div className="flex h-full w-full">
                {ticketChartRows.map((row) => (
                  <div key={row.label} className={row.color} style={{ width: `${row.width}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

