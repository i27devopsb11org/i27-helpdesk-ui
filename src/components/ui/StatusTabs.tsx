"use client";

export type StatusFilter = "ALL" | "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

const TABS: { value: StatusFilter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "OPEN", label: "Open" },
    { value: "IN_PROGRESS", label: "In progress" },
    { value: "RESOLVED", label: "Resolved" },
    { value: "CLOSED", label: "Closed" },
];

interface StatusTabsProps {
    tickets: { status?: string }[];
    value: StatusFilter;
    onChange: (value: StatusFilter) => void;
}

/** Status filter with live counts — replaces decorative KPI cards with something you can act on. */
export default function StatusTabs({ tickets, value, onChange }: StatusTabsProps) {
    const count = (s: StatusFilter) =>
        s === "ALL" ? tickets.length : tickets.filter((t) => (t.status || "OPEN") === s).length;

    return (
        <div className="flex items-center gap-1 overflow-x-auto" role="tablist">
            {TABS.map((tab) => {
                const active = value === tab.value;
                return (
                    <button
                        key={tab.value}
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(tab.value)}
                        className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[13px] whitespace-nowrap ${
                            active ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                        }`}
                    >
                        {tab.label}
                        <span className={`tabular-nums text-xs ${active ? "text-gray-300" : "text-gray-400"}`}>
                            {count(tab.value)}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

export function filterByStatus<T extends { status?: string }>(tickets: T[], filter: StatusFilter): T[] {
    return filter === "ALL" ? tickets : tickets.filter((t) => (t.status || "OPEN") === filter);
}
