"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeft, Lock, ShieldCheck } from "@/components/manage/ui/Icons";
import { Button } from "@/components/manage/ui/Button";
import { Input } from "@/components/manage/ui/Input";

export function LoginForm({
  dbConfigured,
  isSubdomain,
  portfolioUrl,
}: {
  dbConfigured: boolean;
  isSubdomain: boolean;
  portfolioUrl: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTarget = isSubdomain ? "/" : "/manage";
  const callbackUrl = searchParams.get("callbackUrl") || defaultTarget;

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [totpCode, setTotpCode] = React.useState("");
  const [showTotp, setShowTotp] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        totpCode: showTotp ? totpCode : undefined,
        redirect: false,
      });

      if (!result) {
        setError("Unable to reach authentication service.");
        return;
      }

      if (result.error) {
        const code = result.code || result.error;
        if (code === "TOTP_REQUIRED") {
          setShowTotp(true);
          setError("Enter the 6-digit authenticator code (or recovery code) to continue.");
        } else if (code === "INVALID_TOTP") {
          setShowTotp(true);
          setError("Invalid 2FA code. Please try again.");
        } else if (code === "RATE_LIMITED") {
          setError("Too many failed attempts. Try again in 15 minutes.");
        } else if (code === "DB_UNAVAILABLE") {
          setError("PostgreSQL is not configured yet. Add DATABASE_URL in .env.local.");
        } else {
          setError("Invalid email or password.");
        }
        return;
      }

      const safeTarget = callbackUrl.startsWith("/") ? callbackUrl : defaultTarget;
      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh w-full bg-[#F5F5F3] flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] rounded-[12px] border border-[#EDEDEA] bg-white p-6 space-y-5 shadow-[var(--m-shadow-popover)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-[#252525] text-white flex items-center justify-center">
              <Lock className="h-3.5 w-3.5" />
            </span>
            <div>
              <h1 className="text-[14px] font-semibold text-[#252525]">Manage</h1>
              <p className="text-[12px] text-[#9A9A96]">Private studio workspace</p>
            </div>
          </div>
          <a
            href={portfolioUrl}
            className="inline-flex items-center gap-1 text-[12px] text-[#6B6B68] hover:text-[#252525] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Portfolio</span>
          </a>
        </div>

        {!dbConfigured ? (
          <div className="rounded-[10px] border border-[#EDEDEA] bg-[#FBEAE2]/65 px-3 py-2.5 text-[12px] text-[#7C3F28] space-y-1">
            <p className="font-medium">Database setup pending</p>
            <p className="text-[11px] leading-relaxed">
              Add <code className="font-mono">DATABASE_URL</code> and{" "}
              <code className="font-mono">AUTH_SECRET</code> to{" "}
              <code className="font-mono">.env.local</code>, then run{" "}
              <code className="font-mono">npx prisma migrate dev</code> and{" "}
              <code className="font-mono">npx prisma db seed</code>.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="manage-email" className="block text-[12px] font-medium text-[#252525]">
              Owner email
            </label>
            <Input
              id="manage-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ruthwik@nagaruthwik.com"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="manage-password" className="block text-[12px] font-medium text-[#252525]">
              Password
            </label>
            <Input
              id="manage-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>

          {showTotp ? (
            <div className="space-y-1 pt-1">
              <label
                htmlFor="manage-totp"
                className="flex items-center gap-1.5 text-[12px] font-medium text-[#252525]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#6B6B68]" />
                <span>2FA authenticator code</span>
              </label>
              <Input
                id="manage-totp"
                name="totpCode"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
                autoFocus
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowTotp(true)}
              className="text-[11px] text-[#9A9A96] hover:text-[#252525] transition-colors cursor-pointer"
            >
              Have 2FA enabled? Enter code
            </button>
          )}

          {error ? (
            <div
              role="alert"
              className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]"
            >
              {error}
            </div>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={loading}
            className="w-full mt-1"
          >
            {loading ? "Signing in..." : "Sign in to Manage"}
          </Button>
        </form>
      </div>
    </div>
  );
}
