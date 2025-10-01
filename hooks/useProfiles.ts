import { useCallback, useEffect, useState } from "react"

import type { Profile } from "../types"
import { storageManager } from "../utils/storage"

/**
 * Hook for managing profiles
 */
export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load profiles from storage
  const loadProfiles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const loadedProfiles = await storageManager.getProfiles()
      setProfiles(loadedProfiles)
    } catch (err) {
      console.error("Error loading profiles:", err)
      setError("Failed to load profiles")
    } finally {
      setLoading(false)
    }
  }, [])

  // Save a profile
  const saveProfile = useCallback(
    async (profile: Profile): Promise<boolean> => {
      try {
        setError(null)
        const success = await storageManager.saveProfile(profile)
        if (success) {
          await loadProfiles() // Reload profiles after saving
        } else {
          setError("Failed to save profile")
        }
        return success
      } catch (err) {
        console.error("Error saving profile:", err)
        setError("Failed to save profile")
        return false
      }
    },
    [loadProfiles]
  )

  // Delete a profile
  const deleteProfile = useCallback(
    async (profileId: string): Promise<boolean> => {
      try {
        setError(null)
        const success = await storageManager.deleteProfile(profileId)
        if (success) {
          await loadProfiles() // Reload profiles after deleting
        } else {
          setError("Failed to delete profile")
        }
        return success
      } catch (err) {
        console.error("Error deleting profile:", err)
        setError("Failed to delete profile")
        return false
      }
    },
    [loadProfiles]
  )

  // Set profile as default
  const setDefaultProfile = useCallback(
    async (profileId: string): Promise<boolean> => {
      try {
        setError(null)
        const success = await storageManager.setDefaultProfile(profileId)
        if (success) {
          await loadProfiles() // Reload profiles after setting default
        } else {
          setError("Failed to set default profile")
        }
        return success
      } catch (err) {
        console.error("Error setting default profile:", err)
        setError("Failed to set default profile")
        return false
      }
    },
    [loadProfiles]
  )

  // Get profile by ID
  const getProfile = useCallback(
    (profileId: string): Profile | undefined => {
      return profiles.find((p) => p.id === profileId)
    },
    [profiles]
  )

  // Get default profile
  const getDefaultProfile = useCallback((): Profile | undefined => {
    return profiles.find((p) => p.isDefault)
  }, [profiles])

  // Check if profile name exists
  const profileNameExists = useCallback(
    (name: string, excludeId?: string): boolean => {
      return profiles.some(
        (p) =>
          p.name.toLowerCase() === name.toLowerCase() &&
          (!excludeId || p.id !== excludeId)
      )
    },
    [profiles]
  )

  // Export profiles to JSON
  const exportProfiles = useCallback(async (): Promise<void> => {
    try {
      setError(null)
      const backupData = {
        version: "1.0",
        timestamp: new Date(),
        profiles: profiles,
        metadata: {
          extensionVersion: chrome.runtime.getManifest().version,
          browserName: navigator.userAgent.includes("Chrome")
            ? "Chrome"
            : "Unknown",
          profileCount: profiles.length
        }
      }

      const jsonString = JSON.stringify(backupData, null, 2)
      const blob = new Blob([jsonString], { type: "application/json" })
      const url = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = url
      link.download = `irctc-profiles-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Error exporting profiles:", err)
      setError("Failed to export profiles")
    }
  }, [profiles])

  // Import profiles from JSON
  const importProfiles = useCallback(
    async (
      file: File
    ): Promise<{
      success: boolean
      profilesImported: number
      errors: string[]
    }> => {
      try {
        setError(null)
        const text = await file.text()
        const data = JSON.parse(text)

        const errors: string[] = []
        let profilesImported = 0

        if (!data.profiles || !Array.isArray(data.profiles)) {
          throw new Error("Invalid backup file format")
        }

        for (const profileData of data.profiles) {
          try {
            // Validate profile structure
            if (
              !profileData.id ||
              !profileData.name ||
              !profileData.journey ||
              !profileData.passengers
            ) {
              errors.push(
                `Invalid profile structure: ${profileData.name || "Unknown"}`
              )
              continue
            }

            // Check if profile name already exists
            if (profileNameExists(profileData.name)) {
              profileData.name = `${profileData.name} (Imported)`
            }

            // Generate new ID to avoid conflicts
            const newProfile: Profile = {
              ...profileData,
              id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              createdAt: new Date(),
              updatedAt: new Date(),
              isDefault: false // Don't import as default
            }

            const success = await storageManager.saveProfile(newProfile)
            if (success) {
              profilesImported++
            } else {
              errors.push(`Failed to save profile: ${profileData.name}`)
            }
          } catch (err) {
            const errorMessage =
              err instanceof Error ? err.message : "Unknown error"
            errors.push(
              `Error processing profile: ${profileData.name || "Unknown"} - ${errorMessage}`
            )
          }
        }

        if (profilesImported > 0) {
          await loadProfiles() // Reload profiles after importing
        }

        return {
          success: profilesImported > 0,
          profilesImported,
          errors
        }
      } catch (err) {
        console.error("Error importing profiles:", err)
        setError("Failed to import profiles")
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error occurred"
        return {
          success: false,
          profilesImported: 0,
          errors: [errorMessage]
        }
      }
    },
    [profileNameExists, loadProfiles]
  )

  // Clear all profile data
  const clearAllData = useCallback(async (): Promise<boolean> => {
    try {
      setError(null)
      // Delete all profiles one by one
      const deletePromises = profiles.map((profile) =>
        storageManager.deleteProfile(profile.id)
      )
      const results = await Promise.all(deletePromises)
      const success = results.every((result) => result)

      if (success) {
        await loadProfiles() // Reload profiles after clearing
      } else {
        setError("Failed to clear some profile data")
      }
      return success
    } catch (err) {
      console.error("Error clearing profile data:", err)
      setError("Failed to clear profile data")
      return false
    }
  }, [profiles, loadProfiles])

  // Update profile usage count
  const updateProfileUsage = useCallback(
    async (profileId: string): Promise<boolean> => {
      try {
        setError(null)
        const profile = profiles.find((p) => p.id === profileId)
        if (!profile) {
          setError("Profile not found")
          return false
        }

        // Increment usage count and update timestamp
        const updatedProfile = {
          ...profile,
          usageCount: (profile.usageCount || 0) + 1,
          updatedAt: new Date()
        }

        const success = await storageManager.saveProfile(updatedProfile)
        if (success) {
          // Update local state without full reload for better performance
          setProfiles((prevProfiles) =>
            prevProfiles.map((p) => (p.id === profileId ? updatedProfile : p))
          )
        } else {
          setError("Failed to update profile usage")
        }
        return success
      } catch (err) {
        console.error("Error updating profile usage:", err)
        setError("Failed to update profile usage")
        return false
      }
    },
    [profiles]
  )

  // Load profiles on mount
  useEffect(() => {
    loadProfiles()
  }, [loadProfiles])

  return {
    profiles,
    loading,
    error,
    saveProfile,
    deleteProfile,
    setDefaultProfile,
    getProfile,
    getDefaultProfile,
    profileNameExists,
    exportProfiles,
    importProfiles,
    clearAllData,
    updateProfileUsage,
    refreshProfiles: loadProfiles
  }
}
