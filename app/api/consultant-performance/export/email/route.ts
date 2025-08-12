import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")
    const month = searchParams.get("month")
    const year = searchParams.get("year")

    if (!email || !month || !year) {
      return NextResponse.json({ error: "Email, month, and year are required" }, { status: 400 })
    }

    // Get consultant performance data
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

    const totalResult = await sql`
      SELECT COUNT(*) as total
      FROM admissions
      WHERE EXTRACT(MONTH FROM created_at) = ${Number.parseInt(month)}
        AND EXTRACT(YEAR FROM created_at) = ${Number.parseInt(year)}
    `

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ]

    const monthName = monthNames[Number.parseInt(month) - 1]

    // In a real implementation, you would integrate with an email service
    console.log(`Sending consultant performance report to ${email}`)
    console.log(`Report for ${monthName} ${year}`)
    console.log(`Total applications: ${totalResult[0].total}`)
    console.log(`Consultants: ${consultantData.length}`)

    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return NextResponse.json({
      message: `Consultant performance report successfully sent to ${email}`,
      period: `${monthName} ${year}`,
      totalApplications: Number(totalResult[0].total),
      consultantCount: consultantData.length,
    })
  } catch (error) {
    console.error("Error sending consultant performance email:", error)
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
  }
}
