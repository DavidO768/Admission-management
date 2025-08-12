"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Download, Mail, Filter, Edit2, Check, X } from "lucide-react"

interface Admission {
  id: number
  student_name: string
  consultant_name: string
  program_of_interest: string
  school_name: string
  email_address: string
  home_address: string
  admission_status: string
  visa_status: string
  created_at: string
  updated_at: string
}

export function AdmissionManagement() {
  const [admissions, setAdmissions] = useState<Admission[]>([])
  const [filteredAdmissions, setFilteredAdmissions] = useState<Admission[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingData, setEditingData] = useState<{ admission_status: string; visa_status: string }>({
    admission_status: "",
    visa_status: "",
  })

  // Filter states
  const [filters, setFilters] = useState({
    month: "",
    year: new Date().getFullYear().toString(),
    startDate: "",
    endDate: "",
    searchTerm: "",
  })

  useEffect(() => {
    loadAdmissions()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [admissions, filters])

  const loadAdmissions = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/admissions")
      if (response.ok) {
        const data = await response.json()
        setAdmissions(data)
      } else {
        setMessage({ type: "error", text: "Failed to load admissions" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while loading admissions" })
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...admissions]

    // Apply search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase()
      filtered = filtered.filter(
        (admission) =>
          admission.student_name.toLowerCase().includes(searchLower) ||
          admission.consultant_name.toLowerCase().includes(searchLower) ||
          admission.school_name.toLowerCase().includes(searchLower) ||
          admission.program_of_interest.toLowerCase().includes(searchLower) ||
          admission.email_address.toLowerCase().includes(searchLower),
      )
    }

    // Apply date filters
    if (filters.startDate && filters.endDate) {
      filtered = filtered.filter((admission) => {
        const admissionDate = new Date(admission.created_at)
        const start = new Date(filters.startDate)
        const end = new Date(filters.endDate)
        return admissionDate >= start && admissionDate <= end
      })
    } else if (filters.month && filters.year) {
      filtered = filtered.filter((admission) => {
        const admissionDate = new Date(admission.created_at)
        return (
          admissionDate.getMonth() + 1 === Number.parseInt(filters.month) &&
          admissionDate.getFullYear() === Number.parseInt(filters.year)
        )
      })
    }

    setFilteredAdmissions(filtered)
  }

  const handleFilterResults = () => {
    applyFilters()
    setMessage({ type: "success", text: `Found ${filteredAdmissions.length} admission(s)` })
  }

  const startEditing = (admission: Admission) => {
    setEditingId(admission.id)
    setEditingData({
      admission_status: admission.admission_status,
      visa_status: admission.visa_status,
    })
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditingData({ admission_status: "", visa_status: "" })
  }

  const saveEditing = async () => {
    if (!editingId) return

    try {
      const response = await fetch(`/api/admissions/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingData),
      })

      if (response.ok) {
        setMessage({ type: "success", text: "Status updated successfully!" })
        loadAdmissions() // Reload data
        cancelEditing()
      } else {
        setMessage({ type: "error", text: "Failed to update status" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while updating status" })
    }
  }

  const handleDownloadPDF = async () => {
    try {
      const queryParams = new URLSearchParams()
      if (filters.month && filters.year) {
        queryParams.append("month", filters.month)
        queryParams.append("year", filters.year)
      } else if (filters.startDate && filters.endDate) {
        queryParams.append("startDate", filters.startDate)
        queryParams.append("endDate", filters.endDate)
      }

      const response = await fetch(`/api/admissions/export/pdf?${queryParams}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `admissions-report-${new Date().toISOString().split("T")[0]}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        setMessage({ type: "success", text: "PDF downloaded successfully!" })
      } else {
        setMessage({ type: "error", text: "Failed to generate PDF" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while downloading PDF" })
    }
  }

  const handleSendEmail = async () => {
    const email = prompt("Enter email address to send the report:")
    if (!email) return

    try {
      const requestBody = {
        email: email,
        ...(filters.month && filters.year && { month: filters.month, year: filters.year }),
        ...(filters.startDate && filters.endDate && { startDate: filters.startDate, endDate: filters.endDate }),
      }

      const response = await fetch(`/api/admissions/export/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        const result = await response.json()
        setMessage({ type: "success", text: result.message || `Report sent to ${email} successfully!` })
      } else {
        const error = await response.json()
        setMessage({ type: "error", text: error.error || "Failed to send email" })
      }
    } catch (error) {
      console.error("Error sending email:", error)
      setMessage({ type: "error", text: "An error occurred while sending email" })
    }
  }

  const getStatusBadge = (status: string, type: "admission" | "visa") => {
    if (type === "admission") {
      switch (status) {
        case "Approved":
          return <Badge className="bg-green-600 text-white">Approved</Badge>
        case "Denied":
          return <Badge variant="destructive">Denied</Badge>
        default:
          return <Badge variant="secondary">Pending</Badge>
      }
    } else {
      switch (status) {
        case "Visa approved":
          return <Badge className="bg-green-600 text-white">Visa Approved</Badge>
        case "Visa denied":
          return <Badge variant="destructive">Visa Denied</Badge>
        case "Visa application submitted":
          return <Badge className="bg-blue-600 text-white">Application Submitted</Badge>
        default:
          return <Badge variant="outline">Documentation in Progress</Badge>
      }
    }
  }

  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ]

  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - 5 + i
    return { value: year.toString(), label: year.toString() }
  })

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8">
      <Card className="bg-card border-green-200 dark:border-green-800">
        <CardHeader className="bg-green-50 dark:bg-green-950 border-b border-green-200 dark:border-green-800">
          <CardTitle className="text-green-800 dark:text-green-200 text-xl">Admission Management</CardTitle>
          <CardDescription className="text-green-700 dark:text-green-300">
            View, filter, and export admission applications
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div className="space-y-2 sm:col-span-2 lg:col-span-1 xl:col-span-1">
              <Label className="text-sm font-medium">Search</Label>
              <Input
                placeholder="Search admissions..."
                value={filters.searchTerm}
                onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                className="h-9"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Month</Label>
              <Select value={filters.month} onValueChange={(value) => setFilters({ ...filters, month: value })}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Months" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Year</Label>
              <Select value={filters.year} onValueChange={(value) => setFilters({ ...filters, year: value })}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year.value} value={year.value}>
                      {year.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Start Date</Label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="h-9"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">End Date</Label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="h-9"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Actions</Label>
              <Button onClick={handleFilterResults} className="w-full h-9 bg-green-600 hover:bg-green-700 text-white">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 mb-6">
            <Button
              onClick={handleDownloadPDF}
              variant="outline"
              className="border-green-200 text-green-700 bg-transparent w-full sm:w-auto"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button
              onClick={handleSendEmail}
              variant="outline"
              className="border-green-200 text-green-700 bg-transparent w-full sm:w-auto"
            >
              <Mail className="w-4 h-4 mr-2" />
              Send via Email
            </Button>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="border border-green-200 dark:border-green-800 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="min-w-full">
                  <TableHeader className="bg-green-600">
                    <TableRow>
                      <TableHead className="text-white font-medium whitespace-nowrap">Student Name</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Consultant</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">School</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Program</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Email</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Admission Status</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Visa Status</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Date</TableHead>
                      <TableHead className="text-white font-medium whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAdmissions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                          No admission applications found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAdmissions.map((admission) => (
                        <TableRow key={admission.id} className="hover:bg-green-50 dark:hover:bg-green-950">
                          <TableCell className="font-medium whitespace-nowrap">{admission.student_name}</TableCell>
                          <TableCell className="whitespace-nowrap">{admission.consultant_name}</TableCell>
                          <TableCell className="whitespace-nowrap">{admission.school_name}</TableCell>
                          <TableCell className="whitespace-nowrap">{admission.program_of_interest}</TableCell>
                          <TableCell className="whitespace-nowrap">{admission.email_address}</TableCell>
                          <TableCell className="whitespace-nowrap">
                            {editingId === admission.id ? (
                              <Select
                                value={editingData.admission_status}
                                onValueChange={(value) => setEditingData({ ...editingData, admission_status: value })}
                              >
                                <SelectTrigger className="w-32 h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Pending">Pending</SelectItem>
                                  <SelectItem value="Approved">Approved</SelectItem>
                                  <SelectItem value="Denied">Denied</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              getStatusBadge(admission.admission_status, "admission")
                            )}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {editingId === admission.id ? (
                              <Select
                                value={editingData.visa_status}
                                onValueChange={(value) => setEditingData({ ...editingData, visa_status: value })}
                              >
                                <SelectTrigger className="w-48 h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Documentation in progress">Documentation in progress</SelectItem>
                                  <SelectItem value="Visa application submitted">Visa application submitted</SelectItem>
                                  <SelectItem value="Visa approved">Visa approved</SelectItem>
                                  <SelectItem value="Visa denied">Visa denied</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              getStatusBadge(admission.visa_status, "visa")
                            )}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {new Date(admission.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {editingId === admission.id ? (
                              <div className="flex space-x-1">
                                <Button size="sm" onClick={saveEditing} className="h-8 w-8 p-0 bg-green-600">
                                  <Check className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={cancelEditing}
                                  className="h-8 w-8 p-0 bg-transparent"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => startEditing(admission)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Results Summary */}
          {!isLoading && (
            <div className="mt-4 text-sm text-muted-foreground text-center">
              Showing {filteredAdmissions.length} of {admissions.length} admission applications
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
