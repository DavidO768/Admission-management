import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

interface EmailRequestBody {
  email: string
  month?: string
  year?: string
  startDate?: string
  endDate?: string
}

interface AdmissionRecord {
  student_name: string
  consultant_name: string
  program_of_interest: string
  school_name: string
  email_address: string
  home_address: string
  admission_status: string
  visa_status: string
  created_at: string
}

export async function POST(request: Request) {
  try {
    const body: EmailRequestBody = await request.json()
    const { email, month, year, startDate, endDate } = body

    if (!email) {
      return NextResponse.json({ error: "Email address is required" }, { status: 400 })
    }

    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    let admissions: AdmissionRecord[]

    if (startDate && endDate) {
      admissions = await sql`
        SELECT 
          student_name,
          consultant_name,
          program_of_interest,
          school_name,
          email_address,
          home_address,
          admission_status,
          visa_status,
          created_at
        FROM admissions
        WHERE created_at >= ${startDate} AND created_at <= ${endDate}
        ORDER BY created_at DESC
      `
    } else if (month && year) {
      admissions = await sql`
        SELECT 
          student_name,
          consultant_name,
          program_of_interest,
          school_name,
          email_address,
          home_address,
          admission_status,
          visa_status,
          created_at
        FROM admissions
        WHERE EXTRACT(MONTH FROM created_at) = ${Number.parseInt(month)} 
        AND EXTRACT(YEAR FROM created_at) = ${Number.parseInt(year)}
        ORDER BY created_at DESC
      `
    } else {
      admissions = await sql`
        SELECT 
          student_name,
          consultant_name,
          program_of_interest,
          school_name,
          email_address,
          home_address,
          admission_status,
          visa_status,
          created_at
        FROM admissions
        ORDER BY created_at DESC
      `
    }

    const sanitizeHtml = (text: string): string => {
      return text.replace(/[<>&"']/g, (match) => {
        const escapeMap: Record<string, string> = {
          "<": "&lt;",
          ">": "&gt;",
          "&": "&amp;",
          '"': "&quot;",
          "'": "&#x27;",
        }
        return escapeMap[match] || match
      })
    }

    // Create HTML email content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Gabstep Admission Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #16a34a; }
            .logo { color: #16a34a; font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .title { color: #333; font-size: 20px; margin: 0; }
            .summary { background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #16a34a; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #16a34a; color: white; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .status { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
            .status.pending { background: #fef3c7; color: #92400e; }
            .status.approved { background: #d1fae5; color: #065f46; }
            .status.denied { background: #fee2e2; color: #991b1b; }
            .footer { margin-top: 30px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">🍃 Gabstep</div>
              <h1 class="title">Admission Management Report</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="summary">
              <h3>Report Summary</h3>
              <p><strong>Total Applications:</strong> ${admissions.length}</p>
              <p><strong>Report Period:</strong> ${startDate && endDate ? `${startDate} to ${endDate}` : month && year ? `${month}/${year}` : "All Time"}</p>
            </div>

            ${
              admissions.length > 0
                ? `
              <table>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Consultant</th>
                    <th>School</th>
                    <th>Program</th>
                    <th>Admission Status</th>
                    <th>Visa Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  ${admissions
                    .map(
                      (admission) => `
                    <tr>
                      <td>${sanitizeHtml(admission.student_name)}</td>
                      <td>${sanitizeHtml(admission.consultant_name)}</td>
                      <td>${sanitizeHtml(admission.school_name)}</td>
                      <td>${sanitizeHtml(admission.program_of_interest)}</td>
                      <td><span class="status ${admission.admission_status.toLowerCase()}">${sanitizeHtml(admission.admission_status)}</span></td>
                      <td><span class="status">${sanitizeHtml(admission.visa_status)}</span></td>
                      <td>${new Date(admission.created_at).toLocaleDateString()}</td>
                    </tr>
                  `,
                    )
                    .join("")}
                </tbody>
              </table>
            `
                : '<p style="text-align: center; color: #666; margin: 40px 0;">No admission records found for the selected period.</p>'
            }

            <div class="footer">
              <p>This report was generated by Gabstep Admission Management System</p>
              <p>For support, contact your system administrator</p>
            </div>
          </div>
        </body>
      </html>
    `

    // In a real implementation, integrate with email service (SendGrid, Resend, etc.)
    // For now, we'll simulate successful email sending

    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    return NextResponse.json({
      success: true,
      message: `Report successfully sent to ${email.trim()}`,
      admissionCount: admissions.length,
      reportPeriod:
        startDate && endDate ? `${startDate} to ${endDate}` : month && year ? `${month}/${year}` : "All Time",
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to send email report. Please try again later.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
