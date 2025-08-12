"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Download, Mail, BarChart3, Trophy, Users, TrendingUp } from "lucide-react"

interface ConsultantPerformance {
  consultant_name: string
  students_brought: number
  rank: number
}

interface PerformanceData {
  consultants: ConsultantPerformance[]
  totalApplications: number
  selectedMonth: string
  selectedYear: string
}

export function ConsultantPerformance() {
  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    consultants: [],
    totalApplications: 0,
    selectedMonth: "",
    selectedYear: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Filter states
  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  })

  useEffect(() => {
    generateReport()
  }, [])

  const generateReport = async () => {
    try {
      setIsLoading(true)
      setMessage(null)

      const response = await fetch(`/api/consultant-performance?month=${filters.month}&year=${filters.year}`)

      if (response.ok) {
        const data = await response.json()
        setPerformanceData({
          consultants: data.consultants,
          totalApplications: data.totalApplications,
          selectedMonth: getMonthName(filters.month),
          selectedYear: filters.year.toString(),
        })
        setMessage({
          type: "success",
          text: `Performance report generated for ${getMonthName(filters.month)} ${filters.year}`,
        })
      } else {
        setMessage({ type: "error", text: "Failed to generate performance report" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while generating the report" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    try {
      const response = await fetch(`/api/consultant-performance/export/pdf?month=${filters.month}&year=${filters.year}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `consultant-performance-${filters.year}-${filters.month.toString().padStart(2, "0")}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        setMessage({ type: "success", text: "Performance report downloaded successfully!" })
      } else {
        setMessage({ type: "error", text: "Failed to generate PDF report" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while downloading the report" })
    }
  }

  const handleEmailReport = async () => {
    const email = prompt("Enter email address to send the performance report:")
    if (!email) return

    try {
      const response = await fetch(
        `/api/consultant-performance/export/email?month=${filters.month}&year=${filters.year}&email=${email}`,
        {
          method: "POST",
        },
      )

      if (response.ok) {
        setMessage({ type: "success", text: `Performance report sent to ${email} successfully!` })
      } else {
        setMessage({ type: "error", text: "Failed to send email report" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while sending the report" })
    }
  }

  const getMonthName = (monthNumber: number) => {
    const months = [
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
    return months[monthNumber - 1]
  }

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Badge className="bg-yellow-500 text-white">🥇 1st</Badge>
      case 2:
        return <Badge className="bg-gray-400 text-white">🥈 2nd</Badge>
      case 3:
        return <Badge className="bg-amber-600 text-white">🥉 3rd</Badge>
      default:
        return <Badge variant="outline">#{rank}</Badge>
    }
  }

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ]

  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - 5 + i
    return { value: year, label: year.toString() }
  })

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card className="bg-card border-green-200 dark:border-green-800">
        <CardHeader className="bg-green-50 dark:bg-green-950 border-b border-green-200 dark:border-green-800">
          <CardTitle className="text-green-800 dark:text-green-200 text-xl flex items-center">
            <BarChart3 className="w-6 h-6 mr-2" />
            Consultant Performance
          </CardTitle>
          <CardDescription className="text-green-700 dark:text-green-300">
            Track the number of students brought in by each consultant per month
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {message && (
            <Alert
              className={`mb-6 ${message.type === "success" ? "border-green-200 bg-green-50 dark:bg-green-950" : "border-red-200 bg-red-50 dark:bg-red-950"}`}
            >
              <AlertDescription
                className={
                  message.type === "success" ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"
                }
              >
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Month</Label>
              <Select
                value={filters.month.toString()}
                onValueChange={(value) => setFilters({ ...filters, month: Number.parseInt(value) })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value.toString()}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Year</Label>
              <Select
                value={filters.year.toString()}
                onValueChange={(value) => setFilters({ ...filters, year: Number.parseInt(value) })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year.value} value={year.value.toString()}>
                      {year.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Generate Report</Label>
              <Button
                onClick={generateReport}
                disabled={isLoading}
                className="w-full h-9 bg-green-600 hover:bg-green-700 text-white"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Loading...
                  </div>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Generate Report
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Export Options</Label>
              <div className="flex space-x-2">
                <Button
                  onClick={handleDownloadPDF}
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 border-green-200 text-green-700 bg-transparent"
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  onClick={handleEmailReport}
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 border-green-200 text-green-700 bg-transparent"
                >
                  <Mail className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Performance Summary Cards */}
          {performanceData.consultants.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-700 dark:text-green-300">Total Applications</p>
                      <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                        {performanceData.totalApplications}
                      </p>
                    </div>
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Active Consultants</p>
                      <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">
                        {performanceData.consultants.length}
                      </p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">Top Performer</p>
                      <p className="text-lg font-bold text-yellow-800 dark:text-yellow-200">
                        {performanceData.consultants[0]?.consultant_name || "N/A"}
                      </p>
                    </div>
                    <Trophy className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Performance Report Title */}
          {performanceData.consultants.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
                Performance for {performanceData.selectedMonth} {performanceData.selectedYear}
              </h3>
            </div>
          )}

          {/* Performance Table */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="border border-green-200 dark:border-green-800 rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-green-600">
                  <TableRow>
                    <TableHead className="text-white font-medium">Rank</TableHead>
                    <TableHead className="text-white font-medium">Consultant Name</TableHead>
                    <TableHead className="text-white font-medium">Students Brought</TableHead>
                    <TableHead className="text-white font-medium">Performance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {performanceData.consultants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No performance data available for the selected period
                      </TableCell>
                    </TableRow>
                  ) : (
                    performanceData.consultants.map((consultant, index) => (
                      <TableRow
                        key={consultant.consultant_name}
                        className={`hover:bg-green-50 dark:hover:bg-green-950 ${index === 0 ? "bg-yellow-50 dark:bg-yellow-950" : ""}`}
                      >
                        <TableCell>{getRankBadge(consultant.rank)}</TableCell>
                        <TableCell className="font-medium">{consultant.consultant_name}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Badge variant="secondary" className="mr-2">
                              {consultant.students_brought}
                            </Badge>
                            {consultant.students_brought > 0 && (
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 ml-2">
                                <div
                                  className="bg-green-600 h-2 rounded-full"
                                  style={{
                                    width: `${(consultant.students_brought / Math.max(...performanceData.consultants.map((c) => c.students_brought))) * 100}%`,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {consultant.students_brought === 0 ? (
                            <Badge variant="outline">No Applications</Badge>
                          ) : consultant.rank === 1 ? (
                            <Badge className="bg-green-600 text-white">Excellent</Badge>
                          ) : consultant.students_brought >= 3 ? (
                            <Badge className="bg-blue-600 text-white">Good</Badge>
                          ) : (
                            <Badge variant="secondary">Average</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Summary Footer */}
          {performanceData.consultants.length > 0 && (
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <div className="text-center">
                <p className="text-sm text-green-700 dark:text-green-300">
                  <strong>Total Applications:</strong> {performanceData.totalApplications} | <strong>Period:</strong>{" "}
                  {performanceData.selectedMonth} {performanceData.selectedYear}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
