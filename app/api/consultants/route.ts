import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const consultants = await sql`
      SELECT id, name, email 
      FROM consultants 
      ORDER BY name ASC
    `

    return NextResponse.json(consultants)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch consultants" }, { status: 500 })
  }
}
