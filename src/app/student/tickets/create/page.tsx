"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Loader2 } from "lucide-react";

const PRIORITIES = [
  { value: "LOW", label: "Low", hint: "General question, no rush" },
  { value: "MEDIUM", label: "Medium", hint: "Something isn't working as expected" },
  { value: "HIGH", label: "High", hint: "Blocked and can't continue" },
];

export default function CreateTicketPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post("/tickets", { title, description, priority });
      router.push("/student/dashboard?created=true");
    } catch (err: any) {
      setError(err.response?.data?.message || "We couldn't submit your ticket. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout pageTitle="New ticket">
      <form onSubmit={handleSubmit} className="max-w-2xl">
        <p className="text-[13px] text-gray-500 mb-5">
          Tell us what&apos;s going on. The more detail you include, the faster we can help.
        </p>

        {error && (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>
        )}

        <div className="card divide-y divide-gray-100">
          <div className="p-4">
            <label className="input-label" htmlFor="title">Subject</label>
            <input
              id="title"
              className="input"
              placeholder="e.g. Can't access the Kubernetes lab"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
              autoFocus
            />
          </div>

          <div className="p-4">
            <label className="input-label" htmlFor="description">Description</label>
            <textarea
              id="description"
              className="input min-h-[160px] resize-y"
              placeholder="What were you trying to do, what happened, and any error messages you saw."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <fieldset className="p-4">
            <legend className="input-label">Priority</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRIORITIES.map((opt) => {
                const selected = priority === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`cursor-pointer rounded-md border px-3 py-2 ${
                      selected ? "border-gray-900 ring-1 ring-gray-900" : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={opt.value}
                      checked={selected}
                      onChange={() => setPriority(opt.value)}
                      className="sr-only"
                    />
                    <span className="block text-[13px] font-medium text-gray-900">{opt.label}</span>
                    <span className="block text-xs text-gray-500">{opt.hint}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <Link href="/student/dashboard" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? "Submitting…" : "Submit ticket"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
