"use client";

import { Search } from "lucide-react";
import StatusBadge from "./StatusBadge";
import PriorityBadge from "./PriorityBadge";
import StatusTabs, { StatusFilter, filterByStatus } from "./StatusTabs";
import { timeAgo, fullDate } from "@/lib/format";

interface TicketTableProps {
    tickets: any[];
    loading: boolean;
    filter: StatusFilter;
    onFilterChange: (f: StatusFilter) => void;
    search: string;
    onSearchChange: (s: string) => void;
    onOpen: (id: number) => void;
    showRequester?: boolean;
    showPriority?: boolean;
    /** Optional assignee cell (admin gets a dropdown). */
    renderAssignee?: (ticket: any) => React.ReactNode;
    emptyTitle?: string;
    emptyAction?: React.ReactNode;
}

export default function TicketTable({
    tickets,
    loading,
    filter,
    onFilterChange,
    search,
    onSearchChange,
    onOpen,
    showRequester = true,
    showPriority = true,
    renderAssignee,
    emptyTitle = "No tickets",
    emptyAction,
}: TicketTableProps) {
    const q = search.trim().toLowerCase();
    const rows = filterByStatus(tickets, filter)
        .filter(
            (t) =>
                !q ||
                t.title?.toLowerCase().includes(q) ||
                t.createdByName?.toLowerCase().includes(q) ||
                String(t.id).includes(q.replace("#", ""))
        )
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime());

    // ID, Subject, Status, Updated + optional columns
    const cols = 4 + (showPriority ? 1 : 0) + (renderAssignee ? 1 : 0);

    return (
        <div className="card overflow-hidden">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-3 py-2 border-b border-gray-200">
                <StatusTabs tickets={tickets} value={filter} onChange={onFilterChange} />
                <label className="flex items-center gap-2 h-8 px-2.5 rounded-md border border-gray-200 bg-white md:w-64 focus-within:border-gray-400">
                    <Search size={14} className="text-gray-400 shrink-0" />
                    <input
                        type="text"
                        placeholder="Search by subject, name or #id"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="bg-transparent text-[13px] text-gray-800 placeholder-gray-400 outline-none w-full"
                    />
                </label>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="table-header">
                            <th className="px-4 py-2 w-16 font-medium">ID</th>
                            <th className="px-4 py-2 font-medium">Subject</th>
                            <th className="px-4 py-2 w-32 font-medium">Status</th>
                            {showPriority && <th className="px-4 py-2 w-28 font-medium">Priority</th>}
                            {renderAssignee && <th className="px-4 py-2 w-48 font-medium">Assignee</th>}
                            <th className="px-4 py-2 w-28 font-medium text-right">Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading &&
                            Array.from({ length: 6 }).map((_, i) => (
                                <tr key={i} className="border-b border-gray-100">
                                    {Array.from({ length: cols }).map((__, j) => (
                                        <td key={j} className="px-4 py-3">
                                            <div className="skeleton h-3.5 w-full max-w-[140px]" />
                                        </td>
                                    ))}
                                </tr>
                            ))}

                        {!loading &&
                            rows.map((t) => (
                                <tr
                                    key={t.id}
                                    className="table-row cursor-pointer"
                                    onClick={() => onOpen(t.id)}
                                >
                                    <td className="table-cell text-gray-400 tabular-nums">#{t.id}</td>
                                    <td className="px-4 py-2.5 text-sm max-w-0 w-full">
                                        <div className="truncate font-medium text-gray-900">{t.title}</div>
                                        {showRequester && t.createdByName && (
                                            <div className="truncate text-xs text-gray-500">{t.createdByName}</div>
                                        )}
                                    </td>
                                    <td className="table-cell">
                                        <StatusBadge status={t.status || "OPEN"} />
                                    </td>
                                    {showPriority && (
                                        <td className="table-cell">
                                            <PriorityBadge priority={t.priority} />
                                        </td>
                                    )}
                                    {renderAssignee && (
                                        <td className="table-cell" onClick={(e) => e.stopPropagation()}>
                                            {renderAssignee(t)}
                                        </td>
                                    )}
                                    <td
                                        className="table-cell text-right text-gray-500 tabular-nums"
                                        title={fullDate(t.updatedAt || t.createdAt)}
                                    >
                                        {timeAgo(t.updatedAt || t.createdAt)}
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>

                {!loading && rows.length === 0 && (
                    <div className="py-14 text-center">
                        <p className="text-sm font-medium text-gray-700">
                            {tickets.length === 0 ? emptyTitle : "No tickets match this view"}
                        </p>
                        {tickets.length === 0 ? (
                            emptyAction && <div className="mt-4 flex justify-center">{emptyAction}</div>
                        ) : (
                            <button
                                className="mt-2 text-[13px] text-gray-500 underline underline-offset-2 hover:text-gray-800"
                                onClick={() => {
                                    onFilterChange("ALL");
                                    onSearchChange("");
                                }}
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
