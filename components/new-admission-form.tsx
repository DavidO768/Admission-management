"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { X, Check, AlertCircle, User, Building, GraduationCap, Mail, MapPin, FileText, Plane } from "lucide-react"

interface School {
  id: number
  name: string
}

export function NewAdmissionForm() {
  const [formData, setFormData] = useState({
    studentName: "",
    consultantName: "",
    programOfInterest: "",
    schoolName: "",
    emailAddress: "",
    homeAddress: "",
    admissionStatus: "Pending",
    visaStatus: "Documentation in progress",
  })

  const [schools, setSchools] = useState<School[]>([])
  const [filteredSchools, setFilteredSchools] = useState<School[]>([])
  const [showSchoolSuggestions, setShowSchoolSuggestions] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  // Load schools on component mount
  useEffect(() => {
    const abortController = new AbortController()

    const loadSchools = async () => {
      try {
        const response = await fetch("/api/schools", {
          signal: abortController.signal,
        })
        if (response.ok) {
          const data = await response.json()
          setSchools(data)
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Failed to load schools:", error)
        }
      }
    }

    loadSchools()

    return () => {
      abortController.abort()
    }
  }, [])

  const loadSchools = async () => {
    try {
      const response = await fetch("/api/schools")
      if (response.ok) {
        const data = await response.json()
        setSchools(data)
      } else {
        setMessage({ type: "error", text: "Failed to load schools" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Network error loading schools" })
    }
  }

  const validateEmail = (email: string): boolean => {
    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    return emailRegex.test(email.trim())
  }

  const sanitizeInput = (input: string): string => {
    return input.trim().replace(/[<>]/g, "")
  }

  const validateForm = (): boolean => {
    const sanitizedData = {
      studentName: sanitizeInput(formData.studentName),
      consultantName: sanitizeInput(formData.consultantName),
      emailAddress: sanitizeInput(formData.emailAddress),
      homeAddress: sanitizeInput(formData.homeAddress),
      programOfInterest: sanitizeInput(formData.programOfInterest),
      schoolName: sanitizeInput(formData.schoolName),
    }

    if (!sanitizedData.studentName || sanitizedData.studentName.length < 2) {
      setMessage({ type: "error", text: "Student name must be at least 2 characters" })
      return false
    }
    if (!sanitizedData.consultantName || sanitizedData.consultantName.length < 2) {
      setMessage({ type: "error", text: "Consultant name must be at least 2 characters" })
      return false
    }
    if (!sanitizedData.emailAddress) {
      setMessage({ type: "error", text: "Email address is required" })
      return false
    }
    if (!validateEmail(sanitizedData.emailAddress)) {
      setMessage({ type: "error", text: "Please enter a valid email address" })
      return false
    }
    if (!sanitizedData.programOfInterest) {
      setMessage({ type: "error", text: "Program of interest is required" })
      return false
    }
    if (!sanitizedData.schoolName) {
      setMessage({ type: "error", text: "School name is required" })
      return false
    }
    if (!sanitizedData.homeAddress || sanitizedData.homeAddress.length < 10) {
      setMessage({ type: "error", text: "Please enter a complete home address (minimum 10 characters)" })
      return false
    }
    return true
  }

  const handleSchoolNameChange = (value: string) => {
    setFormData({ ...formData, schoolName: value })

    if (value.length > 0) {
      const filtered = schools.filter((school) => school.name.toLowerCase().includes(value.toLowerCase()))
      setFilteredSchools(filtered)
      setShowSchoolSuggestions(true)
    } else {
      setShowSchoolSuggestions(false)
    }
  }

  const selectSchool = (schoolName: string) => {
    setFormData({ ...formData, schoolName })
    setShowSchoolSuggestions(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    setMessage(null)

    const abortController = new AbortController()
    const timeoutId = setTimeout(() => abortController.abort(), 30000) // 30 second timeout

    try {
      const sanitizedFormData = {
        ...formData,
        studentName: sanitizeInput(formData.studentName),
        consultantName: sanitizeInput(formData.consultantName),
        emailAddress: sanitizeInput(formData.emailAddress),
        homeAddress: sanitizeInput(formData.homeAddress),
        programOfInterest: sanitizeInput(formData.programOfInterest),
        schoolName: sanitizeInput(formData.schoolName),
      }

      const response = await fetch("/api/admissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sanitizedFormData),
        signal: abortController.signal,
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        setMessage({ type: "success", text: "Admission application saved successfully!" })
        // Reset form
        setFormData({
          studentName: "",
          consultantName: "",
          programOfInterest: "",
          schoolName: "",
          emailAddress: "",
          homeAddress: "",
          admissionStatus: "Pending",
          visaStatus: "Documentation in progress",
        })
        // Reload schools in case a new one was added
        await loadSchools()

        setTimeout(() => setMessage(null), 5000)
      } else {
        const errorData = await response.json().catch(() => ({ message: "Unknown error occurred" }))
        setMessage({ type: "error", text: errorData.message || "Failed to save admission application" })
      }
    } catch (error) {
      clearTimeout(timeoutId)
      if (error.name === "AbortError") {
        setMessage({ type: "error", text: "Request timed out. Please try again." })
      } else {
        setMessage({ type: "error", text: "Network error. Please check your connection and try again." })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setFormData({
      studentName: "",
      consultantName: "",
      programOfInterest: "",
      schoolName: "",
      emailAddress: "",
      homeAddress: "",
      admissionStatus: "Pending",
      visaStatus: "Documentation in progress",
    })
    setMessage(null)
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200"
      case "Denied":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-200"
    }
  }

  const getVisaStatusColor = (status: string) => {
    switch (status) {
      case "Visa approved":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200"
      case "Visa denied":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200"
      case "Visa application submitted":
        return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900 dark:text-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <Card className="bg-card border shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader className="border-b">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-600 rounded-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-foreground text-xl">New Admission Application</CardTitle>
              <CardDescription className="text-muted-foreground">
                Enter the applicant's information below
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          {message && (
            <Alert
              className={`mb-6 animate-in slide-in-from-top-2 duration-300 ${
                message.type === "success"
                  ? "border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800"
                  : "border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800"
              }`}
            >
              {message.type === "success" ? (
                <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              )}
              <AlertDescription
                className={
                  message.type === "success" ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"
                }
              >
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Student Name */}
              <div className="space-y-2">
                <Label htmlFor="studentName" className="text-foreground font-medium flex items-center">
                  <User className="w-4 h-4 mr-2 text-green-600" />
                  Student Name *
                </Label>
                <Input
                  id="studentName"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  onFocus={() => setFocusedField("studentName")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter student's full name"
                  className={`transition-all duration-200 ${
                    focusedField === "studentName"
                      ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 scale-[1.02]"
                      : "border-border hover:border-green-300"
                  }`}
                  required
                />
              </div>

              {/* Consultant Name */}
              <div className="space-y-2">
                <Label htmlFor="consultantName" className="text-foreground font-medium flex items-center">
                  <User className="w-4 h-4 mr-2 text-green-600" />
                  Consultant Name *
                </Label>
                <Input
                  id="consultantName"
                  value={formData.consultantName}
                  onChange={(e) => setFormData({ ...formData, consultantName: e.target.value })}
                  onFocus={() => setFocusedField("consultantName")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter consultant's full name"
                  className={`transition-all duration-200 ${
                    focusedField === "consultantName"
                      ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 scale-[1.02]"
                      : "border-border hover:border-green-300"
                  }`}
                  required
                />
              </div>

              {/* Program of Interest */}
              <div className="space-y-2">
                <Label htmlFor="programOfInterest" className="text-foreground font-medium flex items-center">
                  <GraduationCap className="w-4 h-4 mr-2 text-green-600" />
                  Program of Interest *
                </Label>
                <Input
                  id="programOfInterest"
                  value={formData.programOfInterest}
                  onChange={(e) => setFormData({ ...formData, programOfInterest: e.target.value })}
                  onFocus={() => setFocusedField("programOfInterest")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="e.g., Computer Science, Business Administration"
                  className={`transition-all duration-200 ${
                    focusedField === "programOfInterest"
                      ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 scale-[1.02]"
                      : "border-border hover:border-green-300"
                  }`}
                  required
                />
              </div>

              {/* School Name with Autocomplete */}
              <div className="space-y-2 relative">
                <Label htmlFor="schoolName" className="text-foreground font-medium flex items-center">
                  <Building className="w-4 h-4 mr-2 text-green-600" />
                  School Name *
                </Label>
                <Input
                  id="schoolName"
                  value={formData.schoolName}
                  onChange={(e) => handleSchoolNameChange(e.target.value)}
                  onFocus={() => {
                    setFocusedField("schoolName")
                    if (formData.schoolName) setShowSchoolSuggestions(true)
                  }}
                  onBlur={() => {
                    setFocusedField(null)
                    setTimeout(() => setShowSchoolSuggestions(false), 200)
                  }}
                  placeholder="Start typing school name..."
                  className={`transition-all duration-200 ${
                    focusedField === "schoolName"
                      ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 scale-[1.02]"
                      : "border-border hover:border-green-300"
                  }`}
                  required
                />

                {showSchoolSuggestions && filteredSchools.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto animate-in slide-in-from-top-2 duration-200">
                    {filteredSchools.map((school) => (
                      <button
                        key={school.id}
                        type="button"
                        onClick={() => selectSchool(school.name)}
                        className="w-full text-left px-3 py-2 hover:bg-green-50 dark:hover:bg-green-950 text-sm border-b border-border last:border-b-0 focus:bg-green-50 dark:focus:bg-green-950 focus:outline-none transition-colors duration-150"
                      >
                        <Building className="w-3 h-3 inline mr-2 text-green-600" />
                        {school.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Email Address */}
              <div className="space-y-2">
                <Label htmlFor="emailAddress" className="text-foreground font-medium flex items-center">
                  <Mail className="w-4 h-4 mr-2 text-green-600" />
                  Email Address *
                </Label>
                <Input
                  id="emailAddress"
                  type="email"
                  value={formData.emailAddress}
                  onChange={(e) => setFormData({ ...formData, emailAddress: e.target.value })}
                  onFocus={() => setFocusedField("emailAddress")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="student@example.com"
                  className={`transition-all duration-200 ${
                    focusedField === "emailAddress"
                      ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 scale-[1.02]"
                      : "border-border hover:border-green-300"
                  }`}
                  required
                />
              </div>

              {/* Home Address */}
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="homeAddress" className="text-foreground font-medium flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-green-600" />
                  Home Address *
                </Label>
                <Textarea
                  id="homeAddress"
                  value={formData.homeAddress}
                  onChange={(e) => setFormData({ ...formData, homeAddress: e.target.value })}
                  onFocus={() => setFocusedField("homeAddress")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter complete home address"
                  className={`transition-all duration-200 min-h-[80px] ${
                    focusedField === "homeAddress"
                      ? "border-green-500 ring-2 ring-green-200 dark:ring-green-800 scale-[1.01]"
                      : "border-border hover:border-green-300"
                  }`}
                  required
                />
              </div>

              {/* Admission Status */}
              <div className="space-y-2">
                <Label htmlFor="admissionStatus" className="text-foreground font-medium flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-green-600" />
                  Admission Status
                </Label>
                <Select
                  value={formData.admissionStatus}
                  onValueChange={(value) => setFormData({ ...formData, admissionStatus: value })}
                >
                  <SelectTrigger className="border-border hover:border-green-300 transition-colors duration-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">
                      <div className="flex items-center">
                        <Badge className={`mr-2 ${getStatusBadgeColor("Pending")}`}>Pending</Badge>
                      </div>
                    </SelectItem>
                    <SelectItem value="Approved">
                      <div className="flex items-center">
                        <Badge className={`mr-2 ${getStatusBadgeColor("Approved")}`}>Approved</Badge>
                      </div>
                    </SelectItem>
                    <SelectItem value="Denied">
                      <div className="flex items-center">
                        <Badge className={`mr-2 ${getStatusBadgeColor("Denied")}`}>Denied</Badge>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Visa Status */}
              <div className="space-y-2">
                <Label htmlFor="visaStatus" className="text-foreground font-medium flex items-center">
                  <Plane className="w-4 h-4 mr-2 text-green-600" />
                  Visa Status
                </Label>
                <Select
                  value={formData.visaStatus}
                  onValueChange={(value) => setFormData({ ...formData, visaStatus: value })}
                >
                  <SelectTrigger className="border-border hover:border-green-300 transition-colors duration-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Documentation in progress">
                      <Badge className={`${getVisaStatusColor("Documentation in progress")}`}>
                        Documentation in progress
                      </Badge>
                    </SelectItem>
                    <SelectItem value="Visa application submitted">
                      <Badge className={`${getVisaStatusColor("Visa application submitted")}`}>
                        Visa application submitted
                      </Badge>
                    </SelectItem>
                    <SelectItem value="Visa approved">
                      <Badge className={`${getVisaStatusColor("Visa approved")}`}>Visa approved</Badge>
                    </SelectItem>
                    <SelectItem value="Visa denied">
                      <Badge className={`${getVisaStatusColor("Visa denied")}`}>Visa denied</Badge>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                className="border-border text-muted-foreground hover:bg-muted hover:text-foreground hover:scale-[1.02] transition-all duration-200 w-full sm:w-auto bg-transparent"
              >
                <X className="w-4 h-4 mr-2" />
                Clear
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 text-white px-8 w-full sm:w-auto hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Saving...
                  </div>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Save Application
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
