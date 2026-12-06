"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import TicketTable from "@/components/ui/TicketTable";
import { StatusFilter } from "@/components/ui/StatusTabs";
import { Loader2 } from "lucide-react";

export default function AdminDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tickets, setTickets] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [assigningTicketId, setAssigningTicketId] = useState<number | null>(null);

  /* Admin auth guard */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");

    if (!token || !userRaw) {
      router.replace("/support/login");
      return;
    }

    const user = JSON.parse(userRaw);
    if (!user.roles?.includes("ADMIN")) {
      router.replace("/");
      return;
    }

    setAuthChecked(true);
  }, [router]);

  /* Load tickets */
  const loadTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tickets");
      setTickets(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authChecked) loadTickets();
  }, [authChecked]);

  /* Refresh when returning from a ticket */
  useEffect(() => {
    if (searchParams.get("refresh")) {
      loadTickets();
      router.replace("/admin/dashboard");
    }
  }, [searchParams, router]);

  /* Load agents */
  useEffect(() => {
    api
      .get("/auth/users?role=AGENT")
      .then((res) => setAgents(res.data || []))
      .catch(() => setAgents([]));
  }, []);

  const assignAgent = async (ticketId: number, agentId: number | null) => {
    try {
      setAssigningTicketId(ticketId);
      await api.put(`/tickets/${ticketId}/assign`, { agentId });
      await loadTickets();
    } finally {
      setAssigningTicketId(null);
    }
  };

  if (!authChecked) return null;

  const unassigned = tickets.filter((t) => !t.assignedTo && t.status !== "CLOSED").length;

  return (
    <DashboardLayout
      pageTitle="Tickets"
      subtitle={loading ? undefined : unassigned > 0 ? `${unassigned} unassigned` : "All tickets assigned"}
    >
      <TicketTable
        tickets={tickets}
        loading={loading}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        onOpen={(id) => router.push(`/admin/tickets/${id}`)}
        emptyTitle="No tickets have been raised yet"
        renderAssignee={(ticket) =>
          assigningTicketId === ticket.id ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-gray-500">
              <Loader2 size={13} className="animate-spin" /> Saving
            </span>
          ) : (
            <select
              className={`h-7 w-full max-w-[170px] rounded-md border border-transparent bg-transparent px-1.5 text-[13px] hover:border-gray-300 focus:border-gray-400 outline-none disabled:opacity-50 ${
                ticket.assignedTo ? "text-gray-800" : "text-gray-400"
              }`}
              value={ticket.assignedTo ?? ""}
              disabled={assigningTicketId !== null}
              onChange={(e) =>
                assignAgent(ticket.id, e.target.value === "" ? null : Number(e.target.value))
              }
            >
              <option value="">Unassigned</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.fullName}
                </option>
              ))}
            </select>
          )
        }
      />
    </DashboardLayout>
  );
}
