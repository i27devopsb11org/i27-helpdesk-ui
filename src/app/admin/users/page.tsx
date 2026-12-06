"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Modal from "@/components/ui/Modal";
import Toast from "@/components/ui/Toast";
import { Avatar } from "@/components/ticket/TicketParts";
import { Plus, Search } from "lucide-react";

const ROLE_LABEL: Record<string, string> = { ADMIN: "Administrator", AGENT: "Support agent", USER: "Student" };
const ROLE_FILTERS = [
  { value: "ALL", label: "All" },
  { value: "USER", label: "Students" },
  { value: "AGENT", label: "Agents" },
  { value: "ADMIN", label: "Admins" },
];

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Admin guard
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");
    if (!token || !userRaw) { router.replace("/support/login"); return; }
    const user = JSON.parse(userRaw);
    if (!user.roles?.includes("ADMIN")) { router.replace("/"); return; }

    api.get("/auth/admin/users")
      .then(res => setUsers(res.data || []))
      .finally(() => setLoading(false));
  }, [router]);

  const closeModal = () => { setSelectedUser(null); setPassword(""); setPasswordError(null); };

  const resetPassword = async () => {
    if (!password || password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }
    setSaving(true);
    try {
      await api.put(`/auth/users/${selectedUser.id}/reset-password`, { password });
      setToast(`Password updated for ${selectedUser.fullName}`);
      closeModal();
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || "Couldn't reset the password.");
    } finally { setSaving(false); }
  };

  const q = search.trim().toLowerCase();
  const rows = users
    .filter(u => roleFilter === "ALL" || u.role === roleFilter)
    .filter(u => !q || u.fullName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q));

  const count = (role: string) => role === "ALL" ? users.length : users.filter(u => u.role === role).length;

  return (
    <DashboardLayout
      pageTitle="Users"
      subtitle={loading ? undefined : `${users.length} people`}
      actions={
        <button className="btn-primary" onClick={() => router.push("/admin/users/create")}>
          <Plus size={16} /> Add user
        </button>
      }
    >
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}

      <div className="card overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-3 py-2 border-b border-gray-200">
          <div className="flex items-center gap-1 overflow-x-auto">
            {ROLE_FILTERS.map(f => {
              const active = roleFilter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setRoleFilter(f.value)}
                  className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[13px] whitespace-nowrap ${
                    active ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {f.label}
                  <span className={`tabular-nums text-xs ${active ? "text-gray-300" : "text-gray-400"}`}>{count(f.value)}</span>
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-2 h-8 px-2.5 rounded-md border border-gray-200 bg-white md:w-64 focus-within:border-gray-400">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-[13px] text-gray-800 placeholder-gray-400 outline-none w-full"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 w-40 font-medium">Role</th>
                <th className="px-4 py-2 w-28 font-medium">Status</th>
                <th className="px-4 py-2 w-36 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-100">
                  {Array.from({ length: 4 }).map((__, j) => (
                    <td key={j} className="px-4 py-3"><div className="skeleton h-3.5 w-full max-w-[160px]" /></td>
                  ))}
                </tr>
              ))}

              {!loading && rows.map(u => (
                <tr key={u.id} className="table-row group">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={u.fullName} staff={u.role !== "USER"} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{u.fullName}</div>
                        <div className="text-xs text-gray-500 truncate">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell text-[13px]">{ROLE_LABEL[u.role] || u.role}</td>
                  <td className="table-cell">
                    <span className={`inline-flex items-center gap-1.5 text-[13px] ${u.status === "ACTIVE" ? "text-gray-800" : "text-gray-400"}`}>
                      <span className={`h-2 w-2 rounded-full ${u.status === "ACTIVE" ? "bg-emerald-600" : "bg-gray-300"}`} />
                      {u.status === "ACTIVE" ? "Active" : (u.status || "Inactive").toLowerCase().replace(/^\w/, (c: string) => c.toUpperCase())}
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <button
                      className="text-[13px] text-gray-500 hover:text-gray-900 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                      onClick={() => setSelectedUser(u)}
                    >
                      Reset password
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && rows.length === 0 && (
            <p className="py-14 text-center text-sm text-gray-500">
              {users.length === 0 ? "No users yet" : "No users match this view"}
            </p>
          )}
        </div>
      </div>

      <Modal title="Reset password" isOpen={!!selectedUser} onClose={closeModal}>
        <form
          onSubmit={(e) => { e.preventDefault(); resetPassword(); }}
          className="space-y-4"
        >
          <p className="text-[13px] text-gray-600">
            Set a new password for <span className="font-medium text-gray-900">{selectedUser?.fullName}</span> ({selectedUser?.email}).
          </p>
          <div>
            <label className="input-label" htmlFor="newPassword">New password</label>
            <input
              id="newPassword"
              type="password"
              className="input"
              autoFocus
              value={password}
              onChange={(e) => { setPassword(e.target.value); setPasswordError(null); }}
            />
            {passwordError
              ? <p className="mt-1 text-xs text-red-600">{passwordError}</p>
              : <p className="mt-1 text-xs text-gray-500">At least 6 characters.</p>}
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className="btn-ghost" onClick={closeModal}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Update password"}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
