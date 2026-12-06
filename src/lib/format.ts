import { formatDistanceToNowStrict, format } from "date-fns";

function toDate(value?: string | number | Date | null): Date | null {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
}

/** "5m ago", "3h ago", "2d ago"; older than a week shows the date. */
export function timeAgo(value?: string | number | Date | null): string {
    const d = toDate(value);
    if (!d) return "—";
    const diffDays = (Date.now() - d.getTime()) / 86_400_000;
    if (diffDays > 7) return format(d, "d MMM yyyy");
    const s = formatDistanceToNowStrict(d)
        .replace(/ seconds?/, "s")
        .replace(/ minutes?/, "m")
        .replace(/ hours?/, "h")
        .replace(/ days?/, "d");
    return s === "0s" ? "just now" : `${s} ago`;
}

/** "15 Nov 2026, 14:32" */
export function fullDate(value?: string | number | Date | null): string {
    const d = toDate(value);
    return d ? format(d, "d MMM yyyy, HH:mm") : "—";
}
