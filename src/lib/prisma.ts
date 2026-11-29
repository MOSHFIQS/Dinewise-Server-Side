import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { envVars } from "../config/env";

const globalForPrisma = global as unknown as { 
    prisma: PrismaClient | undefined;
    pool: Pool | undefined;
};

const connectionString = `${envVars.DATABASE_URL}`;

const isLocal =
     !envVars.DATABASE_URL ||
     envVars.DATABASE_URL.includes("localhost") ||
     envVars.DATABASE_URL.includes("127.0.0.1");

// 🚀 Singleton pattern for Database Pool with Serverless connection handling
export const pool =
     globalForPrisma.pool ||
     new Pool({
          connectionString,
          ssl: isLocal ? false : { rejectUnauthorized: false },
          max: process.env.VERCEL ? 2 : 10,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 10000,
     });

// 🚀 Singleton pattern for Prisma Client
const adapter = new PrismaPg(pool);
export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
    globalForPrisma.pool = pool;
}
