"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/login-form"
import { Dashboard } from "@/components/dashboard"
import { LoadingAnimation } from "@/components/loading-animation"

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is already authenticated
    const authStatus = localStorage.getItem("gabstep_authenticated")
    if (authStatus === "true") {
      setIsAuthenticated(true)
    }

    // Show loading animation for 3 seconds
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  const handleLogin = (success: boolean) => {
    if (success) {
      localStorage.setItem("gabstep_authenticated", "true")
      setIsAuthenticated(true)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("gabstep_authenticated")
    setIsAuthenticated(false)
  }

  if (isLoading) {
    return <LoadingAnimation />
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />
  }

  return <Dashboard onLogout={handleLogout} />
}
