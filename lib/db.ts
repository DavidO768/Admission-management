import { neon } from "@neondatabase/serverless"

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL

if (!databaseUrl) {
  throw new Error(
    "No database URL found. Please set DATABASE_URL, POSTGRES_URL, or NEON_DATABASE_URL environment variable.",
  )
}

export const sql = neon(databaseUrl)

export async function testConnection() {
  try {
    await sql`SELECT 1`
    return true
  } catch (error) {
    return false
  }
}
