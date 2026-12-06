"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import LoginLayout from "@/components/auth/LoginLayout";

export default function StudentLoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /* 🔐 BLOCK LOGIN PAGE FOR ANY LOGGED-IN USER */
  useEffect(() => {
    if (loading) return;
    if (!user) return;

    if (user.roles.includes("USER")) {
      router.replace("/student/dashboard");
    } else if (user.roles.includes("ADMIN")) {
      router.replace("/admin/dashboard");
    } else if (user.roles.includes("AGENT")) {
      router.replace("/agent/dashboard");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, userId, fullName, roles } = res.data;

      if (!roles.includes("USER")) {
        setError("Students only. Please use Support Login.");
        setSubmitting(false);
        return;
      }

      login(token, { userId, email, fullName, roles });
      router.replace("/student/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <LoginLayout
      panelLabel="Student portal"
      panelHeading="Get help without the back and forth."
      panelText="Raise an issue once and follow it through to the fix, all from your dashboard."
      panelPoints={[
        "Raise a new support ticket in minutes",
        "Track status and priority as it changes",
        "View the full history of your requests",
      ]}
      title="Student sign in"
      subtitle="Use your i27Academy student account to continue."
      emailPlaceholder="you@example.com"
      email={email}
      password={password}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      error={error}
      submitting={submitting}
      switchPrompt="Support staff?"
      switchLabel="Agent / Admin sign in"
      switchHref="/support/login"
    />
  );
}
