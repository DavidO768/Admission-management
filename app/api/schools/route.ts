import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const schools = await sql`
      SELECT id, name 
      FROM schools 
      ORDER BY name ASC
    `

    return NextResponse.json(schools)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch schools" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name } = await request.json()

    if (!name) {
      return NextResponse.json({ error: "School name is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO schools (name) 
      VALUES (${name})
      ON CONFLICT (name) DO NOTHING
      RETURNING id, name
    `

    return NextResponse.json(result[0] || { name })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create school" }, { status: 500 })
  }
}
