"use client";

interface TopHeaderProps {
    pageTitle: string;
    subtitle?: string;
    actions?: React.ReactNode;
}

export default function TopHeader({ pageTitle, subtitle, actions }: TopHeaderProps) {
    return (
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
            <div className="flex items-center justify-between gap-4 h-14 px-4 lg:px-6">
                <div className="pl-11 lg:pl-0 min-w-0 flex items-baseline gap-3">
                    <h1 className="text-[15px] font-semibold text-gray-900 truncate">{pageTitle}</h1>
                    {subtitle && <p className="hidden sm:block text-[13px] text-gray-500 truncate">{subtitle}</p>}
                </div>
                {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
            </div>
        </header>
    );
}
