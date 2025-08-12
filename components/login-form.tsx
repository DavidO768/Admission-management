"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Lock, AlertCircle } from "lucide-react"

interface LoginFormProps {
  onLogin: (success: boolean) => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Simulate loading delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (password === "Gabstep2025") {
      onLogin(true)
    } else {
      setError("Invalid password. Please try again.")
      onLogin(false)
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary/90 to-primary/80 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Image with Opacity */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15"
        style={{
          backgroundImage: `url('/university-graduation.png')`,
        }}
      />

      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-32 h-32 bg-primary-foreground/5 rounded-full animate-pulse" />
        <div className="absolute top-40 right-32 w-24 h-24 bg-primary-foreground/10 rounded-full animate-bounce" />
        <div className="absolute bottom-32 left-40 w-40 h-40 bg-primary-foreground/5 rounded-full animate-pulse delay-1000" />
        <div className="absolute bottom-20 right-20 w-28 h-28 bg-primary-foreground/10 rounded-full animate-bounce delay-500" />
        <div className="absolute top-1/2 left-10 w-16 h-16 bg-primary-foreground/8 rounded-full animate-ping delay-700" />
        <div className="absolute top-1/3 right-10 w-20 h-20 bg-primary-foreground/6 rounded-full animate-pulse delay-300" />
      </div>

      <Card className="w-full max-w-md relative z-10 bg-card/98 backdrop-blur-md border border-primary/20 shadow-2xl rounded-2xl overflow-hidden">
        {/* Gradient header */}
        <div className="h-2 bg-gradient-to-r from-green-400 via-green-500 to-green-600"></div>

        <CardHeader className="text-center pb-6 pt-8">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform duration-300 overflow-hidden">
            <img src="/gabstep-logo.png" alt="Gabstep Logo" className="w-16 h-16 object-contain" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
            Gabstep
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground font-medium">
            Admission Management System
          </CardDescription>
          <div className="w-16 h-1 bg-gradient-to-r from-green-400 to-green-600 rounded-full mx-auto mt-3"></div>
        </CardHeader>

        <CardContent className="space-y-6 px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="password" className="text-foreground font-semibold text-sm flex items-center">
                <Lock className="w-4 h-4 mr-2 text-green-600" />
                Access Password
              </Label>
              <div className="relative group">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-4 pr-12 h-12 border-2 border-muted focus:border-green-500 focus:ring-2 focus:ring-green-500/20 rounded-xl transition-all duration-300 bg-background/50 backdrop-blur-sm"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-green-100 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-green-600" />
                  ) : (
                    <Eye className="h-4 w-4 text-green-600" />
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <Alert className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800 rounded-xl">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700 dark:text-red-400 font-medium">{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 h-12 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                  Signing In...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <Lock className="w-4 h-4 mr-2" />
                  Sign In
                </div>
              )}
            </Button>
          </form>

          <div className="text-center pt-6 border-t border-border/50">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-sm font-medium text-foreground">Professional Admission Management</p>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse delay-500"></div>
            </div>
            <p className="text-xs text-muted-foreground">Secure • Reliable • Efficient</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
