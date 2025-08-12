"use client"

import { useEffect, useState } from "react"
import { GraduationCap, Users, FileText, TrendingUp } from "lucide-react"

export function LoadingAnimation() {
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)

  const steps = [
    { icon: GraduationCap, label: "Initializing System", color: "text-emerald-400" },
    { icon: Users, label: "Loading Consultants", color: "text-blue-400" },
    { icon: FileText, label: "Preparing Applications", color: "text-purple-400" },
    { icon: TrendingUp, label: "Setting up Analytics", color: "text-orange-400" },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 1.5

        // Update current step based on progress
        if (newProgress >= 25 && currentStep < 1) setCurrentStep(1)
        else if (newProgress >= 50 && currentStep < 2) setCurrentStep(2)
        else if (newProgress >= 75 && currentStep < 3) setCurrentStep(3)

        if (newProgress >= 100) return 100
        return newProgress
      })
    }, 45)

    return () => clearInterval(interval)
  }, [currentStep])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900 flex items-center justify-center relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center text-white max-w-md mx-auto px-6">
        {/* Logo Section */}
        <div className="mb-8">
          <div className="relative w-32 h-32 mx-auto mb-6">
            {/* Rotating Ring */}
            <div
              className="absolute inset-0 border-4 border-green-500/30 rounded-full animate-spin"
              style={{ animationDuration: "3s" }}
            />
            <div
              className="absolute inset-2 border-2 border-emerald-400/50 rounded-full animate-spin"
              style={{ animationDuration: "2s", animationDirection: "reverse" }}
            />

            {/* Logo Container */}
            <div className="absolute inset-4 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20">
              <img
                src="/gabstep-logo.png"
                alt="Gabstep Logo"
                className="w-16 h-16 animate-pulse"
                style={{ filter: "drop-shadow(0 0 10px rgba(34, 197, 94, 0.5))" }}
              />
            </div>
          </div>

          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent animate-pulse">
            Gabstep
          </h1>
          <p className="text-lg text-green-100 font-medium">Admission Management System</p>
        </div>

        {/* Progress Section */}
        <div className="space-y-6">
          {/* Current Step Indicator */}
          <div className="flex items-center justify-center space-x-3 mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = index <= currentStep
              const isCurrent = index === currentStep

              return (
                <div
                  key={index}
                  className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-500 ${
                    isActive ? `${step.color} border-current bg-current/20 scale-110` : "text-white/40 border-white/20"
                  } ${isCurrent ? "animate-pulse" : ""}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              )
            })}
          </div>

          {/* Current Step Label */}
          <div className="h-6">
            <p
              className={`text-sm font-medium transition-all duration-300 ${steps[currentStep]?.color || "text-green-400"}`}
            >
              {steps[currentStep]?.label || "Initializing..."}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-sm mx-auto">
            <div className="bg-white/10 rounded-full h-3 backdrop-blur-sm border border-white/20 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-300 ease-out relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
              </div>
            </div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-green-200">Loading...</p>
              <p className="text-xs text-green-200 font-mono">{Math.round(progress)}%</p>
            </div>
          </div>
        </div>

        {/* Bottom Text */}
        <div className="mt-8 text-xs text-white/60">
          <p>Preparing your admission management experience</p>
        </div>
      </div>
    </div>
  )
}
