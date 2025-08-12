"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { NewAdmissionForm } from "@/components/new-admission-form"
import { AdmissionManagement } from "@/components/admission-management"
import { ConsultantPerformance } from "@/components/consultant-performance"
import { LogOut, Plus, FileText, BarChart3, Menu, X, Settings, GraduationCap } from "lucide-react"

interface DashboardProps {
  onLogout: () => void
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("new-admission")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const tabs = [
    { id: "new-admission", label: "New Admission", icon: Plus },
    { id: "admission-management", label: "Admission Management", icon: FileText },
    { id: "consultant-performance", label: "Consultant Performance", icon: BarChart3 },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Always stays green */}
      <header className="bg-green-600 text-white shadow-lg relative z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold hidden sm:block">Admission Management System</h1>
            <h1 className="text-lg font-bold sm:hidden">Gabstep AMS</h1>
          </div>

          <div className="flex items-center space-x-3">
            {/* Desktop menu */}
            <div className="hidden md:flex items-center space-x-3">
              <ModeToggle />
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="text-white border-white/30 hover:bg-white/20 hover:border-white/50 transition-all duration-200 hover:scale-105 active:scale-95 backdrop-blur-sm bg-transparent"
              >
                <LogOut className="w-4 h-4 mr-2" />
                <span className="font-medium">Sign Out</span>
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white hover:bg-white/20 p-2 transition-all duration-200 hover:scale-105"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Popup Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Popup Menu */}
          <div className="absolute top-20 right-4 bg-card border border-border rounded-xl shadow-2xl p-6 min-w-[280px] animate-in slide-in-from-top-2 zoom-in-95 duration-200">
            {/* Close button */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-muted-foreground" />
                <h3 className="font-semibold text-foreground">Settings</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(false)}
                className="h-8 w-8 p-0 hover:bg-muted rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Theme Toggle Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border border-border/50">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Theme Mode</span>
                  <span className="text-xs text-muted-foreground">Switch between light and dark</span>
                </div>
                <ModeToggle />
              </div>

              {/* Logout Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onLogout()
                  setIsMobileMenuOpen(false)
                }}
                className="w-full justify-start p-4 rounded-lg transition-all duration-200 hover:scale-[0.98] active:scale-95 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950 dark:hover:border-red-700"
              >
                <LogOut className="w-4 h-4 mr-3" />
                <span className="font-medium">Sign Out</span>
              </Button>
            </div>

            {/* Decorative element */}
            <div className="mt-4 pt-4 border-t border-border/50">
              <p className="text-xs text-muted-foreground text-center">Gabstep Admission System</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="bg-card border-b sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id)
                    setIsMobileMenuOpen(false)
                  }}
                  className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap min-w-fit hover:scale-[1.02] ${
                    activeTab === tab.id
                      ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted hover:bg-muted/50"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden text-xs">{tab.label.split(" ")[0]}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="transition-all duration-300 ease-in-out">
          {activeTab === "new-admission" && <NewAdmissionForm />}
          {activeTab === "admission-management" && <AdmissionManagement />}
          {activeTab === "consultant-performance" && <ConsultantPerformance />}
        </div>
      </main>
    </div>
  )
}
