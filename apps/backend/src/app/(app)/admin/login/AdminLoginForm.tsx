"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { afterLeaving, AuthFrame } from "@/components/AuthFrame";
import { PasswordInput } from "@/components/PasswordInput";
import { safeNextPath } from "@/lib/safeRedirect";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [figure, setFigure] = useState("users");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error ?? "Login failed.");
        setLoading(false);
        return;
      }
      // Hard navigation: a client-side router.push right after the session
      // cookie is set can race with Next's router cache and briefly render
      // a stale not-found for the target route. A full navigation always
      // picks up the new cookie cleanly.
      const to = safeNextPath(searchParams.get("next"), "/admin/dashboard");
      setLeaving(true);
      afterLeaving(() => {
        window.location.href = to;
      });
    } catch {
      setError("Network error - please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthFrame figure={leaving ? "shield" : figure} leaving={leaving}>
        <div className="auth-heading">
          <h1>Admin console</h1>
          <p>Sign in to manage content, bookings, members and settings.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin2-field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoFocus autoComplete="username" onFocus={() => setFigure("members")} />
          </div>
          <div className="admin2-field">
            <label htmlFor="password">Password</label>
            <PasswordInput id="password" name="password" required onFocus={() => setFigure("users")} autoComplete="current-password" />
          </div>
          <Link href="/forgot-password?from=admin" className="forgot-link">
                  Forgot password?
                </Link>
          <p className="error-text" role="alert">
            {error}
          </p>
          <button type="submit" className="admin2-btn" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
    </AuthFrame>
  );
}

export function AdminLoginForm() {
  return (
    <Suspense fallback={null}>
      <LoginFormInner />
    </Suspense>
  );
}
