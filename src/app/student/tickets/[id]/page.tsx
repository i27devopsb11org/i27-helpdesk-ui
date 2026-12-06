"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "@/components/ui/PriorityBadge";
import { fullDate } from "@/lib/format";
import {
  TicketHeader,
  TicketBody,
  Panel,
  PropertyList,
  Avatar,
  Conversation,
  TicketLoading,
  TicketNotFound,
} from "@/components/ticket/TicketParts";

const BACK = { href: "/student/dashboard", label: "My tickets" };

export default function StudentTicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [ticket, setTicket] = useState<any>(null);
  const [assignedAgent, setAssignedAgent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentUsers, setCommentUsers] = useState<Record<number, any>>({});

  /* Student auth guard */
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");
    if (!token || !userRaw) { router.replace("/student/login"); return; }
    try {
      const u = JSON.parse(userRaw);
      if (!u.roles?.includes("USER")) router.replace("/");
    } catch { router.replace("/student/login"); }
  }, [router]);

  /* Load ticket + assigned agent */
  useEffect(() => {
    if (!id) return;
    const loadTicket = async () => {
      try {
        const res = await api.get(`/tickets/${id}`);
        const data = res.data;
        setTicket(data);
        if (data.assignedTo) {
          try {
            const userRes = await api.get(`/auth/users/${data.assignedTo}`);
            setAssignedAgent(userRes.data);
          } catch { setAssignedAgent(null); }
        }
      } catch { setTicket(null); } finally { setLoading(false); }
    };
    loadTicket();
  }, [id]);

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
        const responses = await Promise.allSettled(missing.map((uid: number) => api.get(`/auth/users/${uid}`)));
        const resolved: Record<number, any> = {};
        responses.forEach((r, i) => { if (r.status === "fulfilled") resolved[missing[i]] = r.value.data; });
        setCommentUsers((prev: any) => ({ ...prev, ...resolved }));
      }
    }).catch(() => { setComments([]); setCommentsError("Comments are unavailable right now."); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* Add comment */
  const postComment = async () => {
    if (!newComment.trim() || !id) return;
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    setPosting(true);
    try {
      const res = await api.post("/comments", {
        ticket_id: Number(id), commented_by: u.userId,
        commented_by_role: "USER", comment: newComment.trim(),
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

  const agentName = assignedAgent ? assignedAgent.fullName || assignedAgent.email : null;

  return (
    <DashboardLayout pageTitle={`Ticket #${ticket.id}`}>
      <TicketHeader backHref={BACK.href} backLabel={BACK.label} ticket={ticket} />

      <TicketBody
        main={
          <Conversation
            description={ticket.description}
            requester={user?.fullName || "You"}
            createdAt={ticket.createdAt}
            comments={comments}
            commentUsers={commentUsers}
            error={commentsError}
            draft={newComment}
            onDraftChange={setNewComment}
            posting={posting}
            onPost={postComment}
            placeholder="Add more details or reply to the support team…"
          />
        }
        side={
          <Panel title="Details">
            <PropertyList
              rows={[
                { label: "Status", value: <StatusBadge status={ticket.status || "OPEN"} /> },
                { label: "Priority", value: <PriorityBadge priority={ticket.priority} /> },
                {
                  label: "Assigned to",
                  value: agentName ? (
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Avatar name={agentName} staff size={20} />
                      <span className="truncate">{agentName}</span>
                    </span>
                  ) : (
                    <span className="text-gray-400">Waiting for an agent</span>
                  ),
                },
                { label: "Created", value: fullDate(ticket.createdAt) },
                { label: "Updated", value: fullDate(ticket.updatedAt) },
              ]}
            />
          </Panel>
        }
      />
    </DashboardLayout>
  );
}
