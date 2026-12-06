"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ChevronRight, Loader2 } from "lucide-react";

const ROLES = [
  { value: "USER", label: "Student", hint: "Raises tickets and tracks their own requests" },
  { value: "AGENT", label: "Support agent", hint: "Works on tickets assigned to them" },
  { value: "ADMIN", label: "Administrator", hint: "Full access, assigns tickets, manages users" },
];

export default function CreateUserPage() {
  const router = useRouter();

  const [form, setForm] = useState({ email: "", fullName: "", password: "", role: "USER" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/auth/admin/users", form);
      router.push("/admin/users");
    } catch (err: any) {
      setError(err.response?.data?.message || "Couldn't create the user. Check the details and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Add user">
      <form onSubmit={submit} className="max-w-2xl">
        <nav className="flex items-center gap-1 text-[13px] text-gray-500 mb-4">
          <Link href="/admin/users" className="hover:text-gray-900">Users</Link>
          <ChevronRight size={13} className="text-gray-400" />
          <span className="text-gray-400">New</span>
        </nav>

        {error && (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>
        )}

        <div className="card divide-y divide-gray-100">
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label" htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                type="text"
                required
                autoFocus
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="input-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input"
                placeholder="name@i27academy.com"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="input-label" htmlFor="password">Temporary password</label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input sm:max-w-xs"
              />
              <p className="mt-1 text-xs text-gray-500">At least 6 characters. Share it with the user privately.</p>
            </div>
          </div>

          <fieldset className="p-4">
            <legend className="input-label">Role</legend>
            <div className="space-y-1">
              {ROLES.map((r) => (
                <label key={r.value} className="flex items-start gap-2.5 rounded-md px-2 py-1.5 hover:bg-gray-50 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    checked={form.role === r.value}
                    onChange={() => setForm({ ...form, role: r.value })}
                    className="mt-0.5 accent-gray-900"
                  />
                  <span>
                    <span className="block text-[13px] font-medium text-gray-900">{r.label}</span>
                    <span className="block text-xs text-gray-500">{r.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <Link href="/admin/users" className="btn-ghost">Cancel</Link>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? "Creating…" : "Create user"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
