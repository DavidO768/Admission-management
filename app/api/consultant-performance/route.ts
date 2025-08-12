import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = searchParams.get("month")
    const year = searchParams.get("year")

    if (!month || !year) {
      return NextResponse.json({ error: "Month and year are required" }, { status: 400 })
    }

    // Get consultant performance for the specified month/year
    const consultantData = await sql`
      SELECT 
        consultant_name,
        COUNT(*) as students_brought
      FROM admissions
      WHERE EXTRACT(MONTH FROM created_at) = ${Number.parseInt(month)}
        AND EXTRACT(YEAR FROM created_at) = ${Number.parseInt(year)}
      GROUP BY consultant_name
      ORDER BY students_brought DESC
    `

    // Get total applications for the period
    const totalResult = await sql`
      SELECT COUNT(*) as total
      FROM admissions
      WHERE EXTRACT(MONTH FROM created_at) = ${Number.parseInt(month)}
        AND EXTRACT(YEAR FROM created_at) = ${Number.parseInt(year)}
    `

    // Add ranking to consultants
    const consultants = consultantData.map((consultant, index) => ({
      consultant_name: consultant.consultant_name,
      students_brought: Number(consultant.students_brought),
      rank: index + 1,
    }))

    // Get all consultants to include those with 0 applications
    const allConsultants = await sql`
      SELECT DISTINCT name as consultant_name
      FROM consultants
    `

    // Add consultants with 0 applications
    const consultantsWithZero = allConsultants
      .filter((consultant) => !consultants.find((c) => c.consultant_name === consultant.consultant_name))
      .map((consultant, index) => ({
        consultant_name: consultant.consultant_name,
        students_brought: 0,
        rank: consultants.length + index + 1,
      }))

    const allConsultantsData = [...consultants, ...consultantsWithZero]

    return NextResponse.json({
      consultants: allConsultantsData,
      totalApplications: Number(totalResult[0].total),
    })
  } catch (error) {
    console.error("Error fetching consultant performance:", error)
    return NextResponse.json({ error: "Failed to fetch consultant performance" }, { status: 500 })
  }
}
