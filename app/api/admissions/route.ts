import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const month = searchParams.get("month")
    const year = searchParams.get("year")

    let admissions

    if (startDate && endDate) {
      admissions = await sql`
        SELECT 
          id,
          student_name,
          consultant_name,
          program_of_interest,
          school_name,
          email_address,
          home_address,
          admission_status,
          visa_status,
          created_at,
          updated_at
        FROM admissions
        WHERE created_at >= ${startDate} AND created_at <= ${endDate}
        ORDER BY created_at DESC
      `
    } else if (month && year) {
      admissions = await sql`
        SELECT 
          id,
          student_name,
          consultant_name,
          program_of_interest,
          school_name,
          email_address,
          home_address,
          admission_status,
          visa_status,
          created_at,
          updated_at
        FROM admissions
        WHERE EXTRACT(MONTH FROM created_at) = ${Number.parseInt(month)} 
        AND EXTRACT(YEAR FROM created_at) = ${Number.parseInt(year)}
        ORDER BY created_at DESC
      `
    } else {
      admissions = await sql`
        SELECT 
          id,
          student_name,
          consultant_name,
          program_of_interest,
          school_name,
          email_address,
          home_address,
          admission_status,
          visa_status,
          created_at,
          updated_at
        FROM admissions
        ORDER BY created_at DESC
      `
    }

    return NextResponse.json(admissions)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch admissions" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()

    const {
      studentName,
      consultantName,
      programOfInterest,
      schoolName,
      emailAddress,
      homeAddress,
      admissionStatus,
      visaStatus,
    } = data

    // Validate required fields
    if (!studentName || !consultantName || !programOfInterest || !schoolName || !emailAddress || !homeAddress) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Add school to schools table if it doesn't exist
    await sql`
      INSERT INTO schools (name) 
      VALUES (${schoolName})
      ON CONFLICT (name) DO NOTHING
    `

    // Add consultant to consultants table if it doesn't exist
    await sql`
      INSERT INTO consultants (name) 
      VALUES (${consultantName})
      ON CONFLICT (name) DO NOTHING
    `

    // Insert the admission record
    const result = await sql`
      INSERT INTO admissions (
        student_name,
        consultant_name,
        program_of_interest,
        school_name,
        email_address,
        home_address,
        admission_status,
        visa_status
      ) VALUES (
        ${studentName},
        ${consultantName},
        ${programOfInterest},
        ${schoolName},
        ${emailAddress},
        ${homeAddress},
        ${admissionStatus},
        ${visaStatus}
      )
      RETURNING *
    `

    return NextResponse.json(result[0])
  } catch (error) {
    return NextResponse.json({ error: "Failed to create admission" }, { status: 500 })
  }
}
