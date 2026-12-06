"use client";

import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";

interface DashboardLayoutProps {
    children: React.ReactNode;
    pageTitle: string;
    subtitle?: string;
    actions?: React.ReactNode;
}

export default function DashboardLayout({ children, pageTitle, subtitle, actions }: DashboardLayoutProps) {
    return (
        <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <TopHeader pageTitle={pageTitle} subtitle={subtitle} actions={actions} />
                <main className="flex-1 overflow-y-auto px-4 py-5 lg:px-6">
                    <div className="max-w-[1200px] mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
}
