"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import LoginLayout from "@/components/auth/LoginLayout";

export default function SupportLoginPage() {
  const router = useRouter();
  const { login, user, loading: authLoading } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || authLoading) return;

    if (user?.roles?.includes("ADMIN")) {
      router.replace("/admin/dashboard");
    } else if (user?.roles?.includes("AGENT")) {
      router.replace("/agent/dashboard");
    }
  }, [mounted, authLoading, user, router]);

  if (!mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, userId, roles, fullName, email: loginEmail } = res.data;

      if (!roles.includes("ADMIN") && !roles.includes("AGENT")) {
        setError("Access denied. Support users only.");
        setSubmitting(false);
        return;
      }

      login(token, { userId, email: loginEmail, fullName, roles });

      if (roles.includes("ADMIN")) {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/agent/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LoginLayout
      panelLabel="Support portal"
      panelHeading="Resolve student requests, start to finish."
      panelText="Work your queue, keep students informed, and close tickets with a clear record of every step."
      panelPoints={[
        "Work the queue of assigned tickets",
        "Update status and respond to students",
        "Manage users and oversee all activity",
      ]}
      title="Support sign in"
      subtitle="For i27Academy agents and administrators only."
      emailPlaceholder="support@company.com"
      email={email}
      password={password}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      error={error}
      submitting={submitting}
      switchPrompt="Are you a student?"
      switchLabel="Student sign in"
      switchHref="/student/login"
    />
  );
}
