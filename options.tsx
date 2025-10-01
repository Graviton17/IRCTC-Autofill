import {
  Database,
  Download,
  HelpCircle,
  Settings,
  Users,
  Zap
} from "lucide-react"
import React, { useCallback, useEffect, useState } from "react"

import {
  Button,
  Card,
  ErrorBoundary,
  LoadingSpinner
} from "./components/common"
import {
  DataManagement,
  GlobalSettings,
  HelpSection,
  ProfileManagement
} from "./components/options"
import { AppProvider, useGlobalState } from "./contexts"
import { useNotifications, useProfiles, useSettings } from "./hooks"
import type { Profile } from "./types"

import "./styles/globals.css"

interface NavigationItem {
  id: string
  label: string
  icon: React.ReactNode
  component: React.ComponentType<any>
}

const navigationItems: NavigationItem[] = [
  {
    id: "profiles",
    label: "Profile Management",
    icon: <Users className="w-4 h-4" />,
    component: ProfileManagement
  },
  {
    id: "settings",
    label: "Global Settings",
    icon: <Settings className="w-4 h-4" />,
    component: GlobalSettings
  },
  {
    id: "data",
    label: "Import & Export",
    icon: <Database className="w-4 h-4" />,
    component: DataManagement
  },
  {
    id: "help",
    label: "Help & About",
    icon: <HelpCircle className="w-4 h-4" />,
    component: HelpSection
  }
]

function OptionsContent() {
  // State
  const [activeSection, setActiveSection] = useState("profiles")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Use shared state
  const { profiles, loading, error } = useGlobalState()

  // Hooks for specific functionality
  const { exportProfiles } = useProfiles()
  const { addNotification } = useNotifications()

  // Helper for aria-expanded
  const getAriaExpanded = (isOpen: boolean): "true" | "false" =>
    isOpen ? "true" : "false"

  // Get current navigation item
  const currentItem = navigationItems.find((item) => item.id === activeSection)
  const CurrentComponent = currentItem?.component

  // Handlers
  const handleSectionChange = useCallback((sectionId: string) => {
    setActiveSection(sectionId)
    setIsMobileMenuOpen(false)

    // Update URL hash for deep linking
    window.location.hash = sectionId
  }, [])

  const handleExportAllData = useCallback(async () => {
    try {
      await exportProfiles()
      addNotification({
        title: "Success",
        message: "All data exported successfully",
        type: "success"
      })
    } catch (error) {
      console.error("Export failed:", error)
      addNotification({
        title: "Error",
        message: "Failed to export data",
        type: "error"
      })
    }
  }, [exportProfiles, addNotification])

  const handleOpenPopup = useCallback(() => {
    // Open extension popup in new tab for testing
    chrome.tabs.create({ url: chrome.runtime.getURL("popup.html") })
  }, [])

  // Initialize section from URL hash
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash && navigationItems.some((item) => item.id === hash)) {
      setActiveSection(hash)
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <div className="mt-4 text-lg text-gray-600">
            Loading extension options...
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img
              src="/assets/icon.png"
              alt=""
              className="w-8 h-8"
              onError={(e) => {
                // Fallback to placeholder if icon not found
                e.currentTarget.style.display = "none"
              }}
            />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                IRCTC Autofill
              </h1>
              <span className="text-sm text-gray-500">Extension Options</span>
            </div>
          </div>

          <nav
            className="hidden md:flex items-center space-x-4"
            aria-label="Options navigation">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleOpenPopup}
              aria-label="Open quick autofill popup">
              <Zap className="w-4 h-4 mr-2" />
              Quick Fill
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleExportAllData}
              aria-label="Export all extension data">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={getAriaExpanded(isMobileMenuOpen)}>
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>

        {/* Mobile navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-1 mt-4">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSectionChange(item.id)}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                    activeSection === item.id
                      ? "bg-primary-100 text-primary-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                  aria-current={activeSection === item.id ? "page" : undefined}>
                  <span className="mr-3 flex-shrink-0">{item.icon}</span>
                  <span className="flex-1 text-left">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>

      <div className="flex">
        {/* Sidebar Navigation - Desktop */}
        <aside
          className="hidden md:block w-64 bg-gray-50 border-r border-gray-200 min-h-screen"
          role="navigation"
          aria-label="Options sections">
          <nav className="p-4 space-y-1">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSectionChange(item.id)}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                  activeSection === item.id
                    ? "bg-primary-100 text-primary-700 border-r-2 border-primary-500"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
                aria-current={activeSection === item.id ? "page" : undefined}>
                <span className="mr-3 flex-shrink-0">{item.icon}</span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.id === "profiles" && profiles.length > 0 && (
                  <span
                    className="inline-flex items-center justify-center px-2 py-0.5 ml-2 text-xs font-medium bg-gray-200 text-gray-800 rounded-full"
                    aria-label={`${profiles.length} profiles`}>
                    {profiles.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            {/* Section Header */}
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-primary-600">{currentItem?.icon}</span>
                <h2 className="text-2xl font-bold text-gray-900">
                  {currentItem?.label}
                </h2>
              </div>

              {/* Section descriptions */}
              {activeSection === "profiles" && (
                <p className="text-gray-600">
                  Manage your saved profiles for different travel scenarios.
                  Create, edit, and organize your autofill data.
                </p>
              )}
              {activeSection === "settings" && (
                <p className="text-gray-600">
                  Configure global extension settings and preferences to
                  customize your autofill experience.
                </p>
              )}
              {activeSection === "data" && (
                <p className="text-gray-600">
                  Import and export your profile data for backup or sharing
                  between devices.
                </p>
              )}
              {activeSection === "help" && (
                <p className="text-gray-600">
                  Get help using the extension, view documentation, and access
                  support resources.
                </p>
              )}
            </div>

            {/* Section Content */}
            {CurrentComponent ? (
              <CurrentComponent profiles={profiles} />
            ) : (
              <Card>
                <Card.Body>
                  <div className="text-center py-8">
                    <p className="text-gray-500">Section not found</p>
                  </div>
                </Card.Body>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function OptionsIndex() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <OptionsContent />
      </AppProvider>
    </ErrorBoundary>
  )
}
