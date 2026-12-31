"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { afterLeaving, AuthFrame } from "@/components/AuthFrame";
import { PasswordInput } from "@/components/PasswordInput";
import { safeNextPath } from "@/lib/safeRedirect";

/** Sign-in for the only account holders: AILO lecturers (dosen) and admins. */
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
      const role = json.data?.role;
      const home = ["super_admin", "admin", "staff_lab"].includes(role) ? "/admin/dashboard" : role === "dosen" ? "/dosen" : "/";
      // Hard navigation avoids a stale router-cache 404 right after the
      // session cookie changes (see AdminLoginForm for the same fix).
      const to = safeNextPath(searchParams.get("next"), home);
      setLeaving(true);
      afterLeaving(() => {
        window.location.href = to;
      });
    } catch {
      setError("Network error, please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthFrame figure={leaving ? "shield" : figure} leaving={leaving}>
        <div className="auth-heading">
          <h1>Welcome back</h1>
          <p>For AILO lecturers and admins.</p>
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
          <Link href="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
          <p className="error-text" role="alert">
            {error}
          </p>
          <button type="submit" className="admin2-btn" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
          <p className="auth-hint">Members don&apos;t need an account. Lab bookings use your member card number.</p>
        </form>
    </AuthFrame>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={null}>
      <LoginFormInner />
    </Suspense>
  );
}
