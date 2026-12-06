"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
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

const BACK = { href: "/agent/dashboard", label: "My queue" };

const STATUS_OPTIONS = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "CLOSED", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

export default function AgentTicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [ticket, setTicket] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentUsers, setCommentUsers] = useState<Record<number, any>>({});

  /* Agent auth guard */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");
    if (!token || !userRaw) { router.replace("/support/login"); return; }
    try {
      const user = JSON.parse(userRaw);
      if (!user.roles?.includes("AGENT")) router.replace("/");
    } catch { router.replace("/support/login"); }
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
      } catch { setTicket(null); } finally { setLoading(false); }
    };
    loadTicket();
  }, [id]);

  /* Load activities */
  const loadActivities = async () => {
    if (!id) return;
    try {
      const res = await api.get(`/tickets/${id}/activities`);
      setActivities(res.data || []);
    } catch { setActivities([]); }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadActivities(); }, [id]);

  /* Load comments + authors */
  useEffect(() => {
    if (!id) return;
    api.get(`/comments/${id}`).then(async (res) => {
      const data = res.data || [];
      setComments(data);
      setCommentsError(null);
      const userIds: number[] = Array.from(new Set<number>(data.map((c: any) => Number(c.commented_by))));
      const missing: number[] = userIds.filter((uid: number) => !commentUsers[uid]);
      if (missing.length > 0) {
        const responses = await Promise.allSettled(
          missing.map((uid: number) => api.get(`/auth/admin/users/${uid}`).catch(() => api.get(`/auth/users/${uid}`)))
        );
        const resolved: Record<number, any> = {};
        responses.forEach((r, i) => { if (r.status === "fulfilled") resolved[missing[i]] = r.value.data; });
        setCommentUsers((prev: any) => ({ ...prev, ...resolved }));
      }
    }).catch(() => { setComments([]); setCommentsError("Comments are unavailable right now."); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* Update status / priority */
  const updateTicket = async (updates: any) => {
    if (!id) return;
    setSaving(true);
    try {
      await api.put(`/tickets/${id}`, updates);
      const res = await api.get(`/tickets/${id}`);
      setTicket((prev: any) => ({ ...res.data, createdByName: prev?.createdByName }));
      await loadActivities();
    } finally { setSaving(false); }
  };

  /* Add comment */
  const postComment = async () => {
    if (!newComment.trim() || !id) return;
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setPosting(true);
    try {
      const res = await api.post("/comments", {
        ticket_id: Number(id), commented_by: user.userId,
        commented_by_role: "AGENT", comment: newComment.trim(),
      });
      setComments((prev: any[]) => [...prev, res.data]);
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
            placeholder={`Reply to ${ticket.createdByName || "the student"}…`}
          />
        }
        side={
          <>
            <Panel title="Details" right={saving ? <span className="text-xs text-gray-400">Saving…</span> : null}>
              <PropertyList
                rows={[
                  {
                    label: "Status",
                    value: (
                      <InlineSelect
                        value={ticket.status || "OPEN"}
                        disabled={saving}
                        onChange={(v) => updateTicket({ status: v })}
                        options={STATUS_OPTIONS}
                      />
                    ),
                  },
                  {
                    label: "Priority",
                    value: (
                      <InlineSelect
                        value={ticket.priority || "MEDIUM"}
                        disabled={saving}
                        onChange={(v) => updateTicket({ priority: v })}
                        options={PRIORITY_OPTIONS}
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
