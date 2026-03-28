import { PrismaClient } from "@prisma/client";

declare global {
  var __crmPrisma__: PrismaClient | undefined;
}

export const prisma =
  global.__crmPrisma__ ??
  new PrismaClient({
    log: ["warn", "error"]
  });

if (process.env.NODE_ENV !== "production") {
  global.__crmPrisma__ = prisma;
}

