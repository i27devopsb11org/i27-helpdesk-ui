"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "@/components/ui/PriorityBadge";
import { fullDate } from "@/lib/format";
import {
  TicketHeader,
  TicketBody,
  Panel,
  PropertyList,
  InlineSelect,
  ActivityList,
  Conversation,
  TicketLoading,
  TicketNotFound,
} from "@/components/ticket/TicketParts";

const BACK = { href: "/admin/dashboard?refresh=true", label: "Tickets" };

export default function AdminTicketDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [ticket, setTicket] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>("");

  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentUsers, setCommentUsers] = useState<Record<number, any>>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* Admin auth guard */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");
    if (!token || !userRaw) { router.replace("/support/login"); return; }
    const user = JSON.parse(userRaw);
    if (!user.roles?.includes("ADMIN")) { router.replace("/"); }
  }, [router]);

  /* Load ticket */
  useEffect(() => {
    if (!id) return;
    const loadTicket = async () => {
      try {
        const ticketRes = await api.get(`/tickets/${id}`);
        const ticketData = ticketRes.data;
        let createdByName = `User #${ticketData.createdBy}`;
        try {
          const userRes = await api.get(`/auth/users/${ticketData.createdBy}`);
          createdByName = userRes.data.fullName || userRes.data.email || createdByName;
        } catch { }
        setTicket({ ...ticketData, createdByName });
        setSelectedAgent(ticketData.assignedTo ? String(ticketData.assignedTo) : "");
      } catch { setTicket(null); } finally { setLoading(false); }
    };
    loadTicket();
  }, [id]);

  /* Load agents */
  useEffect(() => {
    api.get("/auth/users?role=AGENT").then(res => setAgents(res.data || [])).catch(() => setAgents([]));
  }, []);

  /* Load activities */
  useEffect(() => {
    if (!id) return;
    api.get(`/tickets/${id}/activities`).then(res => setActivities(res.data || [])).catch(() => setActivities([]));
  }, [id]);

  /* Load comments + resolve authors */
  useEffect(() => {
    if (!id) return;
    api.get(`/comments/${id}`).then(async res => {
      const data = res.data || [];
      setComments(data);
      setCommentsError(null);
      const userIds: number[] = Array.from(new Set(data.map((c: any) => Number(c.commented_by))));
      const missing = userIds.filter(uid => !commentUsers[uid]);
      if (missing.length > 0) {
        const responses = await Promise.allSettled(missing.map(uid => api.get(`/auth/users/${uid}`)));
        const resolved: Record<number, any> = {};
        responses.forEach((r, i) => { if (r.status === "fulfilled") resolved[missing[i]] = r.value.data; });
        setCommentUsers(prev => ({ ...prev, ...resolved }));
      }
    }).catch(() => { setComments([]); setCommentsError("Comments are unavailable right now."); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* Assign agent */
  const assignAgent = async (agentId: string) => {
    setSaving(true);
    try {
      await api.put(`/tickets/${id}/assign`, { agentId: agentId === "" ? null : Number(agentId) });
      const res = await api.get(`/tickets/${id}`);
      setTicket((prev: any) => ({ ...res.data, createdByName: prev?.createdByName }));
      setSelectedAgent(agentId);
      const actRes = await api.get(`/tickets/${id}/activities`);
      setActivities(actRes.data || []);
    } finally { setSaving(false); }
  };

  /* Add comment */
  const postComment = async () => {
    if (!newComment.trim()) return;
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setPosting(true);
    try {
      const res = await api.post("/comments", {
        ticket_id: Number(id), commented_by: user.userId,
        commented_by_role: "ADMIN", comment: newComment.trim(),
      });
      setComments(prev => [...prev, res.data]);
      setNewComment("");
    } finally { setPosting(false); }
  };

  if (loading) {
    return <DashboardLayout pageTitle="Ticket"><TicketLoading /></DashboardLayout>;
  }

  if (!ticket) {
    return (
      <DashboardLayout pageTitle="Ticket">
        <TicketNotFound backHref={BACK.href} backLabel={BACK.label} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle={`Ticket #${ticket.id}`}>
      <TicketHeader backHref={BACK.href} backLabel={BACK.label} ticket={ticket} requester={ticket.createdByName} />

      <TicketBody
        main={
          <Conversation
            description={ticket.description}
            requester={ticket.createdByName}
            createdAt={ticket.createdAt}
            comments={comments}
            commentUsers={commentUsers}
            error={commentsError}
            draft={newComment}
            onDraftChange={setNewComment}
            posting={posting}
            onPost={postComment}
            placeholder="Reply or leave a note…"
          />
        }
        side={
          <>
            <Panel title="Details">
              <PropertyList
                rows={[
                  { label: "Status", value: <StatusBadge status={ticket.status || "OPEN"} /> },
                  { label: "Priority", value: <PriorityBadge priority={ticket.priority} /> },
                  {
                    label: "Assignee",
                    value: (
                      <InlineSelect
                        value={selectedAgent}
                        disabled={saving}
                        onChange={assignAgent}
                        options={[
                          { value: "", label: "Unassigned" },
                          ...agents.map((a) => ({ value: String(a.id), label: a.fullName })),
                        ]}
                      />
                    ),
                  },
                  { label: "Requester", value: <span className="truncate block">{ticket.createdByName}</span> },
                  { label: "Created", value: fullDate(ticket.createdAt) },
                  { label: "Updated", value: fullDate(ticket.updatedAt) },
                ]}
              />
            </Panel>
            <Panel title="Activity">
              <ActivityList activities={activities} />
            </Panel>
          </>
        }
      />
    </DashboardLayout>
  );
}
