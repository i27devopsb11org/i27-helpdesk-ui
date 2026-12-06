interface StatusBadgeProps {
    status: string;
}

const statusConfig: Record<string, { label: string; dot: string; text: string }> = {
    OPEN: { label: "Open", dot: "bg-amber-500", text: "text-gray-800" },
    IN_PROGRESS: { label: "In progress", dot: "bg-blue-600", text: "text-gray-800" },
    RESOLVED: { label: "Resolved", dot: "bg-emerald-600", text: "text-gray-800" },
    CLOSED: { label: "Closed", dot: "bg-gray-400", text: "text-gray-500" },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
    const config = statusConfig[status] || statusConfig.OPEN;

    return (
        <span className={`inline-flex items-center gap-1.5 text-[13px] ${config.text}`}>
            <span className={`h-2 w-2 rounded-full ${config.dot}`} />
            {config.label}
        </span>
    );
}

export const STATUS_OPTIONS = Object.entries(statusConfig).map(([value, c]) => ({
    value,
    label: c.label,
}));
