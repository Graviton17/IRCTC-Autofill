import {
  AlertTriangle,
  Archive,
  BarChart3,
  CheckCircle,
  Download,
  FileText,
  RefreshCw,
  Shield,
  Trash2,
  Upload
} from "lucide-react"
import React, { useCallback, useMemo, useRef, useState } from "react"

import { useNotifications, useProfiles } from "../../hooks"
import type { Profile } from "../../types"
import { formatDate, formatFileSize } from "../../utils"
import { Button, LoadingSpinner } from "../common"

interface DataStatistics {
  totalProfiles: number
  totalPassengers: number
  averagePassengersPerProfile: number
  mostUsedProfile?: Profile
  oldestProfile?: Profile
  newestProfile?: Profile
  storageUsed: number
}

const DataManagement: React.FC = () => {
  // Hooks
  const { profiles, importProfiles, exportProfiles, clearAllData } =
    useProfiles()
  const { addNotification } = useNotifications()

  // State
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const [importPreview, setImportPreview] = useState<Profile[] | null>(null)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [showClearConfirmation, setShowClearConfirmation] = useState(false)

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Calculate statistics
  const statistics = useMemo<DataStatistics>(() => {
    if (profiles.length === 0) {
      return {
        totalProfiles: 0,
        totalPassengers: 0,
        averagePassengersPerProfile: 0,
        storageUsed: 0
      }
    }

    const totalProfiles = profiles.length
    const totalPassengers = profiles.reduce(
      (sum, profile) => sum + profile.passengers.length,
      0
    )
    const averagePassengersPerProfile = totalPassengers / totalProfiles

    const mostUsedProfile = profiles.reduce((prev, current) =>
      (current.usageCount || 0) > (prev?.usageCount || 0) ? current : prev
    )

    const sortedByDate = [...profiles].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    const oldestProfile = sortedByDate[0]
    const newestProfile = sortedByDate[sortedByDate.length - 1]

    // Estimate storage used (rough calculation)
    const storageUsed = JSON.stringify(profiles).length

    return {
      totalProfiles,
      totalPassengers,
      averagePassengersPerProfile,
      mostUsedProfile,
      oldestProfile,
      newestProfile,
      storageUsed
    }
  }, [profiles])

  // Export all profiles
  const handleExportProfiles = useCallback(async () => {
    setIsExporting(true)
    try {
      const exportData = {
        profiles,
        exportedAt: new Date().toISOString(),
        version: "1.0",
        totalProfiles: profiles.length,
        statistics
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json"
      })
      const downloadUrl = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = `irctc-autofill-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(downloadUrl)

      addNotification({
        title: "Export Successful",
        type: "success",
        message: `Successfully exported ${profiles.length} profiles`
      })
    } catch (error) {
      addNotification({
        title: "Export Failed",
        type: "error",
        message: "Failed to export profiles"
      })
    } finally {
      setIsExporting(false)
    }
  }, [profiles, statistics, addNotification])

  // Handle file selection for import
  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return

      setImportFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string)

          // Validate the import data structure
          if (!data.profiles || !Array.isArray(data.profiles)) {
            throw new Error("Invalid file format")
          }

          // Basic validation of each profile
          const validProfiles = data.profiles.filter(
            (profile: any) =>
              profile.id &&
              profile.name &&
              profile.passengers &&
              Array.isArray(profile.passengers)
          )

          if (validProfiles.length === 0) {
            throw new Error("No valid profiles found in file")
          }

          setImportPreview(validProfiles)
          addNotification({
            title: "File Validated",
            type: "success",
            message: `Found ${validProfiles.length} valid profiles in file`
          })
        } catch (error) {
          addNotification({
            title: "Invalid File",
            type: "error",
            message: "Invalid file format or corrupted data"
          })
          setImportFile(null)
          setImportPreview(null)
        }
      }
      reader.readAsText(file)
    },
    [addNotification]
  )

  // Import profiles
  const handleImportProfiles = useCallback(async () => {
    if (!importPreview || !importFile) return

    setIsImporting(true)
    try {
      await importProfiles(importFile)
      addNotification({
        title: "Import Successful",
        type: "success",
        message: `Successfully imported ${importPreview.length} profiles`
      })
      setImportPreview(null)
      setImportFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      addNotification({
        title: "Import Failed",
        type: "error",
        message: "Failed to import profiles"
      })
    } finally {
      setIsImporting(false)
    }
  }, [importPreview, importFile, importProfiles, addNotification])

  // Clear all data
  const handleClearAllData = useCallback(async () => {
    setIsClearing(true)
    try {
      await clearAllData()
      addNotification({
        title: "Data Cleared",
        type: "success",
        message: "All data cleared successfully"
      })
      setShowClearConfirmation(false)
    } catch (error) {
      addNotification({
        title: "Clear Failed",
        type: "error",
        message: "Failed to clear data"
      })
    } finally {
      setIsClearing(false)
    }
  }, [clearAllData, addNotification])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Data Management</h2>
        <p className="text-sm text-gray-600 mt-1">
          Backup, restore, and manage your profile data
        </p>
      </div>

      {/* Statistics Overview */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-medium text-gray-900">Data Overview</h3>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Summary of your stored profile data
          </p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {statistics.totalProfiles}
              </div>
              <div className="text-sm text-gray-600">Total Profiles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {statistics.totalPassengers}
              </div>
              <div className="text-sm text-gray-600">Total Passengers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {statistics.averagePassengersPerProfile.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">
                Avg. Passengers/Profile
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {formatFileSize(statistics.storageUsed)}
              </div>
              <div className="text-sm text-gray-600">Storage Used</div>
            </div>
          </div>

          {statistics.mostUsedProfile && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Profile Insights
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Most Used:</span>
                  <div className="font-medium text-gray-900">
                    {statistics.mostUsedProfile.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {statistics.mostUsedProfile.usageCount || 0} times
                  </div>
                </div>
                {statistics.oldestProfile && (
                  <div>
                    <span className="text-gray-600">Oldest Profile:</span>
                    <div className="font-medium text-gray-900">
                      {statistics.oldestProfile.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      Created {formatDate(statistics.oldestProfile.createdAt)}
                    </div>
                  </div>
                )}
                {statistics.newestProfile && (
                  <div>
                    <span className="text-gray-600">Newest Profile:</span>
                    <div className="font-medium text-gray-900">
                      {statistics.newestProfile.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      Created {formatDate(statistics.newestProfile.createdAt)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-green-500" />
            <h3 className="text-lg font-medium text-gray-900">Export Data</h3>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Create a backup of all your profiles and settings
          </p>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700 mb-2">
                Export all {profiles.length} profiles to a JSON file that can be
                imported later.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Includes all profile data and passenger information</li>
                <li>• File is compatible with future versions</li>
                <li>• Can be imported on other devices</li>
              </ul>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={handleExportProfiles}
              disabled={isExporting || profiles.length === 0}
              className="flex items-center space-x-2 ml-4">
              {isExporting ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isExporting ? "Exporting..." : "Export All Data"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Import Section */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Upload className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-medium text-gray-900">Import Data</h3>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Restore profiles from a backup file
          </p>
        </div>
        <div className="p-6 space-y-4">
          {/* File Upload */}
          <div>
            <input
              id="backup-file-input"
              ref={fileInputRef}
              type="file"
              accept=".json"
              title="Select backup file to restore"
              aria-label="Select backup file to restore"
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-primary-600 hover:text-primary-700 font-medium">
                  Choose a backup file
                </button>
                <p className="text-sm text-gray-500 mt-1">
                  or drag and drop a JSON backup file
                </p>
              </div>
            </div>
          </div>

          {/* Import Preview */}
          {importPreview && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-blue-900">
                    Ready to Import
                  </h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Found {importPreview.length} profiles in {importFile?.name}
                  </p>
                  <div className="mt-3 flex items-center space-x-3">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleImportProfiles}
                      disabled={isImporting}
                      className="flex items-center space-x-2">
                      {isImporting ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>
                        {isImporting ? "Importing..." : "Import Profiles"}
                      </span>
                    </Button>
                    <button
                      onClick={() => {
                        setImportPreview(null)
                        setImportFile(null)
                        if (fileInputRef.current)
                          fileInputRef.current.value = ""
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clear Data Section */}
      <div className="bg-white rounded-lg border border-red-200 shadow-sm">
        <div className="px-6 py-4 border-b border-red-200">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-medium text-gray-900">
              Clear All Data
            </h3>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Permanently delete all stored profiles and settings
          </p>
        </div>
        <div className="p-6">
          {!showClearConfirmation ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-700 mb-2">
                  This action will permanently delete all your profiles and
                  cannot be undone.
                </p>
                <p className="text-xs text-red-600">
                  ⚠️ Make sure to export your data first if you want to keep it.
                </p>
              </div>
              <Button
                variant="danger"
                size="md"
                onClick={() => setShowClearConfirmation(true)}
                className="flex items-center space-x-2 ml-4">
                <Trash2 className="w-4 h-4" />
                <span>Clear All Data</span>
              </Button>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-red-900">
                    Confirm Data Deletion
                  </h4>
                  <p className="text-sm text-red-700 mt-1">
                    This will permanently delete all {profiles.length} profiles
                    and cannot be undone.
                  </p>
                  <div className="mt-3 flex items-center space-x-3">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={handleClearAllData}
                      disabled={isClearing}
                      className="flex items-center space-x-2">
                      {isClearing ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      <span>
                        {isClearing ? "Clearing..." : "Yes, Delete All"}
                      </span>
                    </Button>
                    <button
                      onClick={() => setShowClearConfirmation(false)}
                      className="text-sm text-gray-600 hover:text-gray-700">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors text-left">
            <RefreshCw className="w-5 h-5 text-blue-500 mb-2" />
            <div className="text-sm font-medium text-gray-900">
              Refresh Statistics
            </div>
            <div className="text-xs text-gray-500">Update data overview</div>
          </button>
          <button className="p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors text-left">
            <Shield className="w-5 h-5 text-green-500 mb-2" />
            <div className="text-sm font-medium text-gray-900">
              Validate Data
            </div>
            <div className="text-xs text-gray-500">
              Check for data integrity
            </div>
          </button>
          <button className="p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors text-left">
            <Archive className="w-5 h-5 text-purple-500 mb-2" />
            <div className="text-sm font-medium text-gray-900">
              Archive Old Profiles
            </div>
            <div className="text-xs text-gray-500">
              Move unused profiles to archive
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export { DataManagement }
