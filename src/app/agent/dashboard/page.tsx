"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import TicketTable from "@/components/ui/TicketTable";
import { StatusFilter } from "@/components/ui/StatusTabs";

export default function AgentDashboardPage() {
  const router = useRouter();

  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  /* Agent auth guard */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");

    if (!token || !userRaw) {
      router.replace("/support/login");
      return;
    }

    const user = JSON.parse(userRaw);
    if (!user.roles?.includes("AGENT")) {
      router.replace("/");
      return;
    }

    setAuthChecked(true);
  }, [router]);

  /* Load assigned tickets */
  const loadTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tickets/assigned-to-me");
      setTickets(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authChecked) loadTickets();
  }, [authChecked]);

  if (!authChecked) return null;

  const active = tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length;

  return (
    <DashboardLayout
      pageTitle="My queue"
      subtitle={loading ? undefined : `${active} need attention`}
    >
      <TicketTable
        tickets={tickets}
        loading={loading}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        onOpen={(id) => router.push(`/agent/tickets/${id}`)}
        emptyTitle="Nothing assigned to you right now"
      />
    </DashboardLayout>
  );
}
