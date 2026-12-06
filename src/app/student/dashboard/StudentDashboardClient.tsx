"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import TicketTable from "@/components/ui/TicketTable";
import { StatusFilter } from "@/components/ui/StatusTabs";
import Toast from "@/components/ui/Toast";
import { Plus } from "lucide-react";

export default function StudentDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();

  const [tickets, setTickets] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  const ticketCreated = searchParams.get("created");

  /* Auth guard */
  useEffect(() => {
    if (loading) return;
    if (!user || !user.roles?.includes("USER")) {
      router.replace("/student/login");
    }
  }, [loading, user, router]);

  /* Load tickets */
  useEffect(() => {
    if (loading || !user) return;
    api
      .get("/tickets/me")
      .then((res) => setTickets(res.data || []))
      .catch(() => setTickets([]))
      .finally(() => setDataLoading(false));
  }, [loading, user]);

  /* Success toast after creating a ticket */
  useEffect(() => {
    if (ticketCreated) {
      setShowToast(true);
      const timer = setTimeout(() => router.replace("/student/dashboard"), 2000);
      return () => clearTimeout(timer);
    }
  }, [ticketCreated, router]);

  const handleCloseToast = useCallback(() => setShowToast(false), []);

  const newTicketButton = (
    <button className="btn-primary" onClick={() => router.push("/student/tickets/create")}>
      <Plus size={16} />
      New ticket
    </button>
  );

  return (
    <DashboardLayout pageTitle="My tickets" actions={newTicketButton}>
      {showToast && (
        <Toast message="Ticket submitted. We'll get back to you soon." type="success" onClose={handleCloseToast} />
      )}

      <TicketTable
        tickets={tickets}
        loading={loading || !user || dataLoading}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        onOpen={(id) => router.push(`/student/tickets/${id}`)}
        showRequester={false}
        emptyTitle="You haven't raised any tickets yet"
        emptyAction={newTicketButton}
      />
    </DashboardLayout>
  );
}
