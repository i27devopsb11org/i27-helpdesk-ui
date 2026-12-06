interface PriorityBadgeProps {
    priority: string;
}

// Signal-bar style priority: number of filled bars + colour only when it matters.
const priorityConfig: Record<string, { label: string; bars: number; color: string; text: string }> = {
    LOW: { label: "Low", bars: 1, color: "bg-gray-500", text: "text-gray-600" },
    MEDIUM: { label: "Medium", bars: 2, color: "bg-gray-600", text: "text-gray-700" },
    HIGH: { label: "High", bars: 3, color: "bg-orange-600", text: "text-orange-700" },
    CRITICAL: { label: "Critical", bars: 3, color: "bg-red-600", text: "text-red-700 font-medium" },
};

export default function PriorityBadge({ priority }: PriorityBadgeProps) {
    const config = priorityConfig[priority] || priorityConfig.MEDIUM;

    return (
        <span className={`inline-flex items-center gap-1.5 text-[13px] ${config.text}`}>
            <span className="inline-flex items-end gap-[2px] h-3" aria-hidden>
                {[1, 2, 3].map((n) => (
                    <span
                        key={n}
                        className={`w-[3px] rounded-[1px] ${n <= config.bars ? config.color : "bg-gray-200"}`}
                        style={{ height: `${n * 4}px` }}
                    />
                ))}
            </span>
            {config.label}
        </span>
    );
}
