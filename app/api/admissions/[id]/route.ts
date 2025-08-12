import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const { admission_status, visa_status } = await request.json()
    const id = Number.parseInt(params.id)

    if (!admission_status || !visa_status) {
      return NextResponse.json({ error: "Both admission_status and visa_status are required" }, { status: 400 })
    }

    const result = await sql`
      UPDATE admissions 
      SET 
        admission_status = ${admission_status},
        visa_status = ${visa_status},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Admission not found" }, { status: 404 })
    }

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("Error updating admission:", error)
    return NextResponse.json({ error: "Failed to update admission" }, { status: 500 })
  }
}
