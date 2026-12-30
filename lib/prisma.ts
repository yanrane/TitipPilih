import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    // Pages catch query errors and show fallback data, so say it loudly here.
    console.error('[prisma] DATABASE_URL is not set; every query will fail.')
  }
  const adapter = new PrismaPg({
    connectionString: connectionString ?? '',
    // Per serverless instance. Use Neon's pooled host (`-pooler`) for the shared pool.
    max: 5,
    // pg waits forever by default, which would hang pages when the DB is unreachable.
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
  })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

// Kept on globalThis in production too, so separately bundled routes share one pool.
export const prisma = (globalForPrisma.prisma ??= createPrismaClient())
