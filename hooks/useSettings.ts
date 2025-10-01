import { useCallback, useEffect, useState } from "react"

import type { AppSettings } from "../types"
import { DEFAULT_SETTINGS } from "../types/constants"
import { storageManager } from "../utils/storage"

/**
 * Hook for managing application settings
 */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load settings from storage
  const loadSettings = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const loadedSettings = await storageManager.getSettings()
      setSettings(loadedSettings)
    } catch (err) {
      console.error("Error loading settings:", err)
      setError("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }, [])

  // Save settings
  const saveSettings = useCallback(
    async (newSettings: Partial<AppSettings>): Promise<boolean> => {
      try {
        setError(null)
        const success = await storageManager.saveSettings(newSettings)
        if (success) {
          // Update local state with merged settings
          setSettings((prev) => ({ ...prev, ...newSettings }))
        } else {
          setError("Failed to save settings")
        }
        return success
      } catch (err) {
        console.error("Error saving settings:", err)
        setError("Failed to save settings")
        return false
      }
    },
    []
  )

  // Update specific setting section
  const updateAutofillBehavior = useCallback(
    async (
      behavior: Partial<AppSettings["autofillBehavior"]>
    ): Promise<boolean> => {
      const newSettings = {
        ...settings,
        autofillBehavior: { ...settings.autofillBehavior, ...behavior }
      }
      return await saveSettings(newSettings)
    },
    [settings, saveSettings]
  )

  const updateNotifications = useCallback(
    async (
      notifications: Partial<AppSettings["notifications"]>
    ): Promise<boolean> => {
      const newSettings = {
        ...settings,
        notifications: { ...settings.notifications, ...notifications }
      }
      return await saveSettings(newSettings)
    },
    [settings, saveSettings]
  )

  const updateUI = useCallback(
    async (ui: Partial<AppSettings["ui"]>): Promise<boolean> => {
      const newSettings = {
        ...settings,
        ui: { ...settings.ui, ...ui }
      }
      return await saveSettings(newSettings)
    },
    [settings, saveSettings]
  )

  const updatePrivacy = useCallback(
    async (privacy: Partial<AppSettings["privacy"]>): Promise<boolean> => {
      const newSettings = {
        ...settings,
        privacy: { ...settings.privacy, ...privacy }
      }
      return await saveSettings(newSettings)
    },
    [settings, saveSettings]
  )

  // Reset to defaults
  const resetToDefaults = useCallback(async (): Promise<boolean> => {
    return await saveSettings(DEFAULT_SETTINGS)
  }, [saveSettings])

  // Load settings on mount
  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  return {
    settings,
    loading,
    error,
    saveSettings,
    updateAutofillBehavior,
    updateNotifications,
    updateUI,
    updatePrivacy,
    resetToDefaults,
    refreshSettings: loadSettings
  }
}
