"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";

interface LoginLayoutProps {
  /* Left brand panel */
  panelLabel: string;
  panelHeading: string;
  panelText: string;
  panelPoints: string[];

  /* Form */
  title: string;
  subtitle: string;
  emailPlaceholder: string;
  email: string;
  password: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  submitting: boolean;

  /* Link to the other portal */
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
}

export default function LoginLayout({
  panelLabel,
  panelHeading,
  panelText,
  panelPoints,
  title,
  subtitle,
  emailPlaceholder,
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  error,
  submitting,
  switchPrompt,
  switchLabel,
  switchHref,
}: LoginLayoutProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="hidden flex-col justify-between bg-sidebar px-12 py-10 lg:flex xl:px-16">
        <Link
          href="/"
          aria-label="i27Helpdesk home"
          className="text-xl font-bold tracking-tight text-white"
        >
          i27<span className="text-primary-500">Helpdesk</span>
        </Link>

        <div className="max-w-md">
          <p className="mb-5 text-sm font-semibold text-primary-400">
            {panelLabel}
          </p>
          <h2 className="mb-5 font-display text-5xl font-medium leading-[1.08] tracking-tight text-white">
            {panelHeading}
          </h2>
          <p className="mb-8 text-lg leading-relaxed text-slate-300">
            {panelText}
          </p>
          <ul>
            {panelPoints.map((point) => (
              <li
                key={point}
                className="border-t border-white/15 py-3.5 text-sm text-slate-200"
              >
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} i27Academy · Internal Support Platform
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col px-6 py-8 sm:px-10">
        <Link
          href="/"
          aria-label="i27Helpdesk home"
          className="self-start text-xl font-bold tracking-tight text-gray-900 lg:hidden"
        >
          i27<span className="text-primary-500">Helpdesk</span>
        </Link>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={16} />
              Back to home
            </Link>
            <h1 className="mb-2 font-display text-4xl font-medium tracking-tight text-sidebar">
              {title}
            </h1>
            <p className="mb-8 text-gray-600">{subtitle}</p>

            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="input-label">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="input py-3"
                  placeholder={emailPlaceholder}
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="input-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="input py-3 pr-11"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-400 transition-colors hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full py-3 text-base"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 border-t border-gray-200 pt-6 text-sm text-gray-600">
              {switchPrompt}{" "}
              <Link
                href={switchHref}
                className="font-semibold text-primary-600 transition-colors hover:text-primary-700"
              >
                {switchLabel}
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
