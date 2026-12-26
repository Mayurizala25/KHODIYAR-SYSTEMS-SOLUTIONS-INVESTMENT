"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { ADMIN_EMAIL } from "@/lib/auth/admin-email";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface AdminLoginFormProps {
  nextPath?: string;
  initialReason?: string;
}

export function AdminLoginForm({
  nextPath = "/admin",
  initialReason,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(() =>
    initialReason === "unauthorized"
      ? "This account is not authorized for administrator access."
      : initialReason === "config"
        ? "Supabase is not configured. Check the server environment settings."
        : ""
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== ADMIN_EMAIL) {
      setError(`Only ${ADMIN_EMAIL} can access the admin dashboard.`);
      return;
    }
    if (!password) {
      setError("Enter your password to continue.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured. Check the project environment settings.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password, rememberMe }),
      });
      const result = (await response.json()) as { error?: string; signedIn?: boolean };
      if (!response.ok || !result.signedIn) {
        setError(result.error || "Unable to sign in. Check your email and password.");
        return;
      }

      const safeTarget = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.replace(safeTarget);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold text-brand-charcoal">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-12 w-full rounded-xl border border-border-subtle bg-surface-muted/50 px-4 text-sm text-brand-charcoal transition focus:border-brand-red focus:bg-brand-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold text-brand-charcoal">
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-12 w-full rounded-xl border border-border-subtle bg-surface-muted/50 px-4 pr-12 text-sm text-brand-charcoal transition focus:border-brand-red focus:bg-brand-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-brand-charcoal/65 hover:text-brand-red"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-brand-charcoal/75">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="h-3.5 w-3.5 accent-brand-red"
          />
          Remember me
        </label>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-brand-red/25 bg-brand-red/5 px-3 py-2 text-xs text-brand-red">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-4 text-sm font-semibold text-brand-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-brand-red-dark disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <KeyRound className="h-4 w-4" />
          )}
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="text-center text-[11px] text-brand-charcoal/55">
        Sign-in is restricted to the authorized administrator account.
      </p>
    </div>
  );
}
