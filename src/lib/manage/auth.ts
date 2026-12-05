import { randomUUID } from "node:crypto";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { db, isDatabaseConfigured } from "@/lib/manage/db";
import { decryptSecret, verifyPassword, verifyTotpCode } from "@/lib/manage/crypto";

export class TotpRequiredError extends CredentialsSignin {
  code = "TOTP_REQUIRED";
}

export class RateLimitedError extends CredentialsSignin {
  code = "RATE_LIMITED";
}

export class InvalidTotpError extends CredentialsSignin {
  code = "INVALID_TOTP";
}

export class DatabaseUnavailableError extends CredentialsSignin {
  code = "DB_UNAVAILABLE";
}

const CredentialsSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(1),
  totpCode: z.string().trim().optional(),
});

const MAX_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;
const memoryAttempts = new Map<string, { attempts: number; lockedUntil: number | null }>();

async function checkRateLimit(key: string): Promise<boolean> {
  const now = new Date();
  if (!isDatabaseConfigured()) {
    const entry = memoryAttempts.get(key);
    if (entry?.lockedUntil && entry.lockedUntil > now.getTime()) return false;
    return true;
  }

  try {
    const record = await db.authAttempt.findUnique({ where: { key } });
    if (record?.lockedUntil && record.lockedUntil > now) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

async function recordFailedAttempt(key: string): Promise<void> {
  const now = Date.now();
  if (!isDatabaseConfigured()) {
    const prev = memoryAttempts.get(key) ?? { attempts: 0, lockedUntil: null };
    const nextAttempts = prev.attempts + 1;
    memoryAttempts.set(key, {
      attempts: nextAttempts,
      lockedUntil: nextAttempts >= MAX_ATTEMPTS ? now + LOCK_WINDOW_MS : null,
    });
    return;
  }

  try {
    const existing = await db.authAttempt.findUnique({ where: { key } });
    const nextAttempts = (existing?.attempts ?? 0) + 1;
    const lockedUntil = nextAttempts >= MAX_ATTEMPTS ? new Date(now + LOCK_WINDOW_MS) : null;
    await db.authAttempt.upsert({
      where: { key },
      create: { key, attempts: nextAttempts, lockedUntil },
      update: { attempts: nextAttempts, lockedUntil },
    });
  } catch {
    // Ignore rate-limit persistence errors
  }
}

async function clearFailedAttempts(key: string): Promise<void> {
  memoryAttempts.delete(key);
  if (!isDatabaseConfigured()) return;
  try {
    await db.authAttempt.deleteMany({ where: { key } });
  } catch {
    // Ignore
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET || "manage-dev-secret-change-me-in-production",
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/manage/login",
    error: "/manage/login",
  },
  providers: [
    Credentials({
      name: "Owner Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totpCode: { label: "2FA Code", type: "text" },
      },
      async authorize(rawCredentials, request) {
        const parsed = CredentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        if (!isDatabaseConfigured()) {
          throw new DatabaseUnavailableError();
        }

        const { email, password, totpCode } = parsed.data;
        const ipHeader =
          request?.headers?.get?.("x-forwarded-for") ??
          request?.headers?.get?.("x-real-ip") ??
          "local";
        const rateKey = `login:${email}:${ipHeader.split(",")[0]?.trim() || "local"}`;

        const allowed = await checkRateLimit(rateKey);
        if (!allowed) {
          throw new RateLimitedError();
        }

        let user;
        try {
          user = await db.user.findUnique({ where: { email } });
        } catch {
          throw new DatabaseUnavailableError();
        }

        if (!user || !verifyPassword(password, user.passwordHash)) {
          await recordFailedAttempt(rateKey);
          return null;
        }

        if (user.totpEnabled && user.totpSecretEncrypted) {
          if (!totpCode) {
            throw new TotpRequiredError();
          }
          const secret = decryptSecret(user.totpSecretEncrypted);
          const validTotp = verifyTotpCode(secret, totpCode, 1);

          if (!validTotp) {
            // Check single-use recovery codes
            const matchedRecovery = user.recoveryCodesHash.find((h) => verifyPassword(totpCode, h));
            if (!matchedRecovery) {
              await recordFailedAttempt(rateKey);
              throw new InvalidTotpError();
            }
            await db.user.update({
              where: { id: user.id },
              data: {
                recoveryCodesHash: user.recoveryCodesHash.filter((h) => h !== matchedRecovery),
              },
            });
          }
        }

        await clearFailedAttempts(rateKey);

        const jti = randomUUID();
        try {
          await db.authSession.create({
            data: {
              userId: user.id,
              jti,
              userAgent: request?.headers?.get?.("user-agent")?.slice(0, 255) ?? null,
              ipAddress: ipHeader.split(",")[0]?.trim() ?? null,
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
          });
        } catch {
          // Session tracking is best-effort
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          jti,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email;
        token.name = user.name;
        token.jti = (user as { jti?: string }).jti;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.email = token.email ?? "";
        session.user.name = token.name ?? "Owner";
      }
      if (typeof token.jti === "string") {
        (session as { jti?: string }).jti = token.jti;
      }
      return session;
    },
  },
});

export interface ManageOwnerSession {
  userId: string;
  email: string;
  name: string;
  jti?: string;
}

export async function getManageSession(): Promise<ManageOwnerSession | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }

  const jti = (session as { jti?: string }).jti;
  if (jti && isDatabaseConfigured()) {
    try {
      const record = await db.authSession.findUnique({
        where: { jti },
        select: { revokedAt: true, expiresAt: true },
      });
      if (record && (record.revokedAt || record.expiresAt < new Date())) {
        return null;
      }
    } catch {
      // Allow JWT session if DB check transiently fails
    }
  }

  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name ?? "M. Nagaruthwik",
    jti,
  };
}

export async function requireOwner(): Promise<ManageOwnerSession> {
  const session = await getManageSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}
