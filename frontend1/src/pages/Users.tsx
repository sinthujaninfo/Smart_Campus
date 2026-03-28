import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  activateUserByAdmin,
  approveUser,
  createUserByAdmin,
  deleteUserByAdmin,
  getAllUsers,
  getPendingUsers,
  suspendUserByAdmin,
  updateUserByAdmin,
} from '../services/api';
import toast from 'react-hot-toast';

interface PendingUser {
  id: string;
  name: string;
  email: string;
  role: string;
  university?: string;
  whatsappNumber?: string;
}

interface ManagedUser extends PendingUser {
  active: boolean;
}

export default function Users() {
  const emptyForm = useMemo(
    () => ({
      name: '',
      email: '',
      password: '',
      role: 'student' as 'student' | 'administrator' | 'technician',
      university: '',
      whatsappNumber: '',
    }),
    []
  );

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loadingPending, setLoadingPending] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersApiAvailable, setUsersApiAvailable] = useState(true);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [pendingApiAvailable, setPendingApiAvailable] = useState(true);

  const { user } = useAuth();

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const data = await getAllUsers();
      setUsersApiAvailable(true);
      setUsers(Array.isArray(data) ? data : []);
    } catch (error: any) {
      const status = error?.response?.status;
      if (status === 404) {
        setUsersApiAvailable(false);
        setUsers([]);
        return;
      }
      toast.error('Could not load users');
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const loadPendingUsers = useCallback(async () => {
    setLoadingPending(true);
    try {
      const data = await getPendingUsers();
      setPendingApiAvailable(true);
      setPendingUsers(Array.isArray(data) ? data : []);
    } catch (error: any) {
      setPendingUsers([]);
      const status = error?.response?.status;
      if (status === 404) {
        setPendingApiAvailable(false);
        return;
      }
      toast.error('Could not load pending users');
    } finally {
      setLoadingPending(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'administrator') {
      loadUsers();
      loadPendingUsers();
    }
  }, [loadPendingUsers, loadUsers, user?.role]);

  const onApprove = async (id: string) => {
    setApprovingId(id);
    try {
      await approveUser(id);
      toast.success('User approved successfully');
      await loadUsers();
      await loadPendingUsers();
    } catch {
      toast.error('Failed to approve user');
    } finally {
      setApprovingId(null);
    }
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const startEdit = (u: ManagedUser) => {
    setEditingId(u.id);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: String(u.role).toLowerCase() as 'student' | 'administrator' | 'technician',
      university: u.university || '',
      whatsappNumber: u.whatsappNumber || '',
    });
    setShowForm(true);
  };

  const submitForm = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateUserByAdmin(editingId, form);
        toast.success('User updated');
      } else {
        await createUserByAdmin(form);
        toast.success('User created');
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadUsers();
      await loadPendingUsers();
    } catch {
      toast.error('Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const toggleSuspend = async (u: ManagedUser) => {
    try {
      if (u.active) {
        await suspendUserByAdmin(u.id);
        toast.success('User suspended');
      } else {
        await activateUserByAdmin(u.id);
        toast.success('User activated');
      }
      await loadUsers();
      await loadPendingUsers();
    } catch {
      toast.error('Failed to update user status');
    }
  };

  const onDelete = async (id: string) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await deleteUserByAdmin(id);
      toast.success('User deleted');
      if (selectedUser?.id === id) setSelectedUser(null);
      await loadUsers();
      await loadPendingUsers();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  if (user?.role !== 'administrator') {
    return <p className="text-sm text-gray-500">Only admin can access users.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Users</h1>
        <button
          type="button"
          onClick={startCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add User
        </button>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-700">Pending Approvals</h2>
          <button
            type="button"
            onClick={loadPendingUsers}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
        {loadingPending ? (
          <p className="text-sm text-gray-500">Loading pending users...</p>
        ) : !pendingApiAvailable ? (
          <p className="text-sm text-amber-600">
            Pending approvals API not available. Restart backend to enable this feature.
          </p>
        ) : pendingUsers.length === 0 ? (
          <p className="text-sm text-gray-500">No pending approvals.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Role</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">University</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">WhatsApp</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map((u) => (
                  <tr key={u.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 text-gray-700">{u.name}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3 text-gray-700">{u.role}</td>
                    <td className="px-4 py-3 text-gray-700">{u.university || '--'}</td>
                    <td className="px-4 py-3 text-gray-700">{u.whatsappNumber || '--'}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onApprove(u.id)}
                        disabled={approvingId === u.id}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {approvingId === u.id ? 'Approving...' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h2 className="text-lg font-semibold text-gray-700">All Users</h2>
          <button type="button" onClick={loadUsers} className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800">
            Refresh
          </button>
        </div>
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Role</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loadingUsers ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-sm text-gray-500">Loading users...</td>
              </tr>
            ) : !usersApiAvailable ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-sm text-amber-600">
                  Users API not available. Restart backend to enable admin user management.
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-sm text-gray-500">No users found.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-t border-gray-100">
                  <td className="px-4 py-3 text-gray-700">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3 text-gray-700">{u.role}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-1 text-xs font-medium ${u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {u.active ? 'ACTIVE' : 'SUSPENDED/PENDING'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setSelectedUser(u)} className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700 hover:bg-slate-200">View</button>
                      <button type="button" onClick={() => startEdit(u)} className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-700 hover:bg-blue-200">Edit</button>
                      <button type="button" onClick={() => toggleSuspend(u)} className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-800 hover:bg-amber-200">
                        {u.active ? 'Suspend' : 'Activate'}
                      </button>
                      <button type="button" onClick={() => onDelete(u.id)} className="rounded bg-rose-100 px-2 py-1 text-xs text-rose-700 hover:bg-rose-200">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-slate-50 to-white px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">{editingId ? 'Edit User' : 'Add User'}</h2>
                <p className="text-xs text-gray-500">
                  {editingId ? 'Update account information and permissions' : 'Create a new portal account'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }}
                className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>
            <form onSubmit={submitForm} className="p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="text-sm">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Full Name</span>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="User name"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">University Email</span>
                  <input
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="name@university.edu"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Password</span>
                  <input
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder={editingId ? 'Enter new password' : 'Set password'}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Role</span>
                  <select
                    title="Role"
                    aria-label="Role"
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as 'student' | 'administrator' | 'technician' }))}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="student">Student</option>
                    <option value="administrator">Administrator</option>
                    <option value="technician">Technician</option>
                  </select>
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">University</span>
                  <input
                    value={form.university}
                    onChange={(e) => setForm((p) => ({ ...p, university: e.target.value }))}
                    placeholder="Campus Hub"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">WhatsApp Number</span>
                  <input
                    value={form.whatsappNumber}
                    onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                    placeholder="+94771234567"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </label>
              </div>
              <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }} className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200">
                  Cancel
                </button>
                <button disabled={saving} type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-slate-50 to-white px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">User Details</h2>
                <p className="text-xs text-gray-500">Read-only account information</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 p-5">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-gray-500">Name</p>
                <p className="text-sm font-medium text-gray-800">{selectedUser.name}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-800">{selectedUser.email}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-gray-500">Role</p>
                  <p className="text-sm font-medium text-gray-800">{selectedUser.role}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-gray-500">Status</p>
                  <p className="text-sm font-medium text-gray-800">{selectedUser.active ? 'ACTIVE' : 'SUSPENDED/PENDING'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-gray-500">University</p>
                  <p className="text-sm font-medium text-gray-800">{selectedUser.university || '--'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-gray-500">WhatsApp</p>
                  <p className="text-sm font-medium text-gray-800">{selectedUser.whatsappNumber || '--'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

