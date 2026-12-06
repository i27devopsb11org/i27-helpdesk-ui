"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
    Inbox,
    Plus,
    Bell,
    Settings,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen,
    Menu,
    X,
    Users,
} from "lucide-react";
import { useState } from "react";
import SettingsModal from "@/components/SettingsModal";
import NotificationsModal from "@/components/NotificationsModal";

type NavItem = {
    label: string;
    href: string;
    icon: React.ElementType;
    // other paths that should also highlight this item (e.g. ticket detail pages)
    match?: string[];
};

function roleLabel(roles?: string[]) {
    if (roles?.includes("ADMIN")) return "Administrator";
    if (roles?.includes("AGENT")) return "Support agent";
    return "Student";
}

function initials(name?: string) {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "U";
}

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false); // desktop
    const [mobileOpen, setMobileOpen] = useState(false); // mobile drawer
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

    const isAdmin = user?.roles?.includes("ADMIN");
    const isAgent = user?.roles?.includes("AGENT");

    const navItems: NavItem[] = isAdmin
        ? [
              { label: "Tickets", href: "/admin/dashboard", icon: Inbox, match: ["/admin/tickets"] },
              { label: "Users", href: "/admin/users", icon: Users },
          ]
        : isAgent
          ? [{ label: "My queue", href: "/agent/dashboard", icon: Inbox, match: ["/agent/tickets"] }]
          : [
                { label: "My tickets", href: "/student/dashboard", icon: Inbox, match: ["/student/tickets/"] },
                { label: "New ticket", href: "/student/tickets/create", icon: Plus },
            ];

    const isActive = (item: NavItem) => {
        if (pathname === item.href || pathname.startsWith(item.href + "/")) return true;
        // "New ticket" should not also light up "My tickets"
        if (pathname === "/student/tickets/create") return false;
        return item.match?.some((m) => pathname.startsWith(m)) ?? false;
    };

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    const go = (href: string) => {
        setMobileOpen(false);
        router.push(href);
    };

    const itemClass = (active: boolean) =>
        `w-full flex items-center gap-2.5 h-8 px-2.5 rounded-md text-[13px] ${
            active ? "bg-white/10 text-white font-medium" : "text-slate-300 hover:bg-white/5 hover:text-white"
        } ${collapsed ? "lg:justify-center lg:px-0" : ""}`;

    return (
        <>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} user={user} />
            <NotificationsModal isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />

            {/* Mobile open button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="fixed top-3 left-3 z-40 lg:hidden p-2 rounded-md bg-white border border-gray-200 text-gray-700"
                aria-label="Open menu"
            >
                <Menu size={18} />
            </button>

            {mobileOpen && (
                <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            )}

            <aside
                className={`
                    fixed lg:static top-0 left-0 z-50 h-screen flex flex-col shrink-0
                    bg-[#051C36] text-white
                    ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
                    w-[232px] ${collapsed ? "lg:w-[60px]" : "lg:w-[232px]"}
                    transition-[width,transform] duration-150
                `}
            >
                {/* Brand */}
                <div className={`flex items-center h-14 px-4 ${collapsed ? "lg:justify-center lg:px-0" : "justify-between"}`}>
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="grid place-items-center w-6 h-6 rounded bg-primary-500 text-[11px] font-bold shrink-0">
                            i27
                        </span>
                        <span className={`text-sm font-semibold tracking-tight ${collapsed ? "lg:hidden" : ""}`}>
                            Helpdesk
                        </span>
                    </div>
                    <button
                        onClick={() => setMobileOpen(false)}
                        className="lg:hidden p-1 text-slate-400 hover:text-white"
                        aria-label="Close menu"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Primary nav */}
                <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.href}
                                onClick={() => go(item.href)}
                                className={itemClass(isActive(item))}
                                title={collapsed ? item.label : undefined}
                            >
                                <Icon size={16} className="shrink-0" />
                                <span className={collapsed ? "lg:hidden" : ""}>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* Secondary */}
                <div className="px-2 pb-2 space-y-0.5">
                    <button onClick={() => setIsNotificationsOpen(true)} className={itemClass(false)} title={collapsed ? "Notifications" : undefined}>
                        <Bell size={16} className="shrink-0" />
                        <span className={collapsed ? "lg:hidden" : ""}>Notifications</span>
                    </button>
                    <button onClick={() => setIsSettingsOpen(true)} className={itemClass(false)} title={collapsed ? "Settings" : undefined}>
                        <Settings size={16} className="shrink-0" />
                        <span className={collapsed ? "lg:hidden" : ""}>Settings</span>
                    </button>
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className={`hidden lg:flex ${itemClass(false)}`}
                        title={collapsed ? "Expand sidebar" : undefined}
                    >
                        {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} className="shrink-0" />}
                        <span className={collapsed ? "lg:hidden" : ""}>Collapse</span>
                    </button>
                </div>

                {/* Account */}
                <div className={`border-t border-white/10 p-2 flex items-center gap-2.5 ${collapsed ? "lg:flex-col" : ""}`}>
                    <span className="grid place-items-center w-7 h-7 rounded-full bg-slate-600 text-[11px] font-semibold shrink-0">
                        {initials(user?.fullName)}
                    </span>
                    <div className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
                        <p className="text-[13px] font-medium truncate">{user?.fullName || "User"}</p>
                        <p className="text-[11px] text-slate-400 truncate">{roleLabel(user?.roles)}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
                        title="Log out"
                        aria-label="Log out"
                    >
                        <LogOut size={15} />
                    </button>
                </div>
            </aside>
        </>
    );
}
