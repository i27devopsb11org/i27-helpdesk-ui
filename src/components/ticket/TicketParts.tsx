"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { timeAgo, fullDate } from "@/lib/format";
import { SkeletonBlock } from "@/components/ui/LoadingSkeleton";

function initials(name?: string) {
    if (!name) return "?";
    const p = name.trim().split(/\s+/);
    return ((p[0]?.[0] || "") + (p[1]?.[0] || "")).toUpperCase() || "?";
}

export function Avatar({ name, staff = false, size = 28 }: { name?: string; staff?: boolean; size?: number }) {
    return (
        <span
            className={`grid place-items-center rounded-full shrink-0 text-[11px] font-semibold ${
                staff ? "bg-[#051C36] text-white" : "bg-gray-200 text-gray-700"
            }`}
            style={{ width: size, height: size }}
        >
            {initials(name)}
        </span>
    );
}

/* ---------- Page header: breadcrumb + title + meta ---------- */

export function TicketHeader({
    backHref,
    backLabel,
    ticket,
    requester,
}: {
    backHref: string;
    backLabel: string;
    ticket: any;
    requester?: string;
}) {
    return (
        <div className="mb-5">
            <nav className="flex items-center gap-1 text-[13px] text-gray-500 mb-2">
                <Link href={backHref} className="hover:text-gray-900">
                    {backLabel}
                </Link>
                <ChevronRight size={13} className="text-gray-400" />
                <span className="text-gray-400 tabular-nums">#{ticket.id}</span>
            </nav>
            <h2 className="text-xl font-semibold text-gray-900 leading-snug">{ticket.title}</h2>
            <p className="mt-1 text-[13px] text-gray-500">
                {requester ? <>Opened by <span className="text-gray-700">{requester}</span></> : "Opened"}
                {ticket.createdAt && (
                    <span title={fullDate(ticket.createdAt)}> · {timeAgo(ticket.createdAt)}</span>
                )}
            </p>
        </div>
    );
}

/* ---------- Two-column body ---------- */

export function TicketBody({ main, side }: { main: React.ReactNode; side: React.ReactNode }) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
            <div className="min-w-0 space-y-5">{main}</div>
            <aside className="space-y-5 lg:sticky lg:top-0">{side}</aside>
        </div>
    );
}

export function Panel({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
    return (
        <section className="card">
            <header className="flex items-center justify-between px-4 h-10 border-b border-gray-200">
                <h3 className="text-[13px] font-semibold text-gray-900">{title}</h3>
                {right}
            </header>
            <div className="p-4">{children}</div>
        </section>
    );
}

/* ---------- Properties ---------- */

export function PropertyList({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
    return (
        <dl className="space-y-3">
            {rows.map((r) => (
                <div key={r.label} className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2 min-h-[28px]">
                    <dt className="text-[13px] text-gray-500">{r.label}</dt>
                    <dd className="text-[13px] text-gray-900 min-w-0">{r.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function InlineSelect({
    value,
    onChange,
    options,
    disabled,
}: {
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
    disabled?: boolean;
}) {
    return (
        <select
            className="h-7 w-full rounded-md border border-gray-200 bg-white px-2 text-[13px] text-gray-900 outline-none hover:border-gray-300 focus:border-gray-500 disabled:opacity-50"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
        >
            {options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

/* ---------- Activity ---------- */

export function ActivityList({ activities }: { activities: any[] }) {
    if (activities.length === 0) return <p className="text-[13px] text-gray-400">No activity yet</p>;
    return (
        <ol className="relative space-y-3 before:absolute before:left-[3px] before:top-1.5 before:bottom-1.5 before:w-px before:bg-gray-200">
            {activities.map((a: any) => (
                <li key={a.id} className="relative pl-4">
                    <span className="absolute left-0 top-1.5 h-[7px] w-[7px] rounded-full bg-gray-300 ring-2 ring-white" />
                    <p className="text-[13px] text-gray-700 leading-snug">{a.message}</p>
                    <p className="text-xs text-gray-400" title={fullDate(a.createdAt)}>
                        {timeAgo(a.createdAt)}
                    </p>
                </li>
            ))}
        </ol>
    );
}

/* ---------- Conversation (description + comments + composer) ---------- */

const ROLE_LABEL: Record<string, string> = { ADMIN: "Admin", AGENT: "Agent", USER: "Student" };

export function Conversation({
    description,
    requester,
    createdAt,
    comments,
    commentUsers,
    error,
    draft,
    onDraftChange,
    posting,
    onPost,
    placeholder = "Write a reply…",
}: {
    description?: string;
    requester?: string;
    createdAt?: string;
    comments: any[];
    commentUsers: Record<number, any>;
    error?: string | null;
    draft: string;
    onDraftChange: (v: string) => void;
    posting: boolean;
    onPost: () => void;
    placeholder?: string;
}) {
    return (
        <section className="card">
            <ul className="divide-y divide-gray-100">
                {/* Original request */}
                <li className="flex gap-3 p-4">
                    <Avatar name={requester} />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                            <span className="text-[13px] font-medium text-gray-900">{requester || "Requester"}</span>
                            <span className="text-xs text-gray-400" title={fullDate(createdAt)}>
                                {timeAgo(createdAt)}
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-800 whitespace-pre-wrap break-words">
                            {description || <span className="text-gray-400">No description provided.</span>}
                        </p>
                    </div>
                </li>

                {comments.map((c: any) => {
                    const u = commentUsers[c.commented_by];
                    const name = u?.fullName || `User #${c.commented_by}`;
                    const staff = c.commented_by_role === "ADMIN" || c.commented_by_role === "AGENT";
                    return (
                        <li key={c.id} className={`flex gap-3 p-4 ${staff ? "bg-slate-50/70" : ""}`}>
                            <Avatar name={name} staff={staff} />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-[13px] font-medium text-gray-900">{name}</span>
                                    {staff && (
                                        <span className="text-[11px] font-medium text-gray-500">
                                            {ROLE_LABEL[c.commented_by_role] || c.commented_by_role}
                                        </span>
                                    )}
                                    <span className="text-xs text-gray-400" title={fullDate(c.created_at)}>
                                        {timeAgo(c.created_at)}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-gray-800 whitespace-pre-wrap break-words">{c.comment}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {error && (
                <p className="mx-4 mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-800">
                    {error}
                </p>
            )}

            {/* Composer */}
            <div className="border-t border-gray-200 p-3">
                <textarea
                    className="block w-full resize-y min-h-[84px] rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-500"
                    placeholder={placeholder}
                    value={draft}
                    onChange={(e) => onDraftChange(e.target.value)}
                    onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && draft.trim() && !posting) onPost();
                    }}
                />
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-gray-400">Ctrl + Enter to send</span>
                    <button className="btn-primary h-8" disabled={posting || !draft.trim()} onClick={onPost}>
                        {posting ? "Sending…" : "Send reply"}
                    </button>
                </div>
            </div>
        </section>
    );
}

/* ---------- Loading / not found ---------- */

export function TicketLoading() {
    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <div className="skeleton h-3 w-32" />
                <div className="skeleton h-6 w-2/3" />
            </div>
            <TicketBody
                main={<div className="card p-4"><SkeletonBlock lines={6} /></div>}
                side={<div className="card p-4"><SkeletonBlock lines={5} /></div>}
            />
        </div>
    );
}

export function TicketNotFound({ backHref, backLabel }: { backHref: string; backLabel: string }) {
    return (
        <div className="card py-16 text-center">
            <p className="text-sm font-medium text-gray-700">This ticket doesn&apos;t exist or you don&apos;t have access to it.</p>
            <Link href={backHref} className="mt-2 inline-block text-[13px] text-gray-500 underline underline-offset-2 hover:text-gray-800">
                Back to {backLabel.toLowerCase()}
            </Link>
        </div>
    );
}
