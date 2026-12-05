import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  managePrisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.managePrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.managePrisma = db;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}
