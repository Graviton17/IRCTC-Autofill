import { Storage } from "@plasmohq/storage"

import type { AppSettings, Profile, StorageData } from "../types"
import {
  DEFAULT_SETTINGS,
  EXTENSION_INFO,
  STORAGE_KEYS
} from "../types/constants"

// Initialize storage instance
const storage = new Storage()

/**
 * Storage utility functions for managing profiles and settings
 */
export class StorageManager {
  private static instance: StorageManager
  private storage: Storage

  private constructor() {
    this.storage = new Storage()
  }

  public static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager()
    }
    return StorageManager.instance
  }

  /**
   * Get all profiles from storage
   */
  async getProfiles(): Promise<Profile[]> {
    try {
      const profiles = (await this.storage.get(STORAGE_KEYS.PROFILES)) as
        | Profile[]
        | undefined
      return profiles || []
    } catch (error) {
      console.error("Error getting profiles:", error)
      return []
    }
  }

  /**
   * Save a profile to storage
   */
  async saveProfile(profile: Profile): Promise<boolean> {
    try {
      const profiles = await this.getProfiles()
      const existingIndex = profiles.findIndex((p) => p.id === profile.id)

      if (existingIndex >= 0) {
        profiles[existingIndex] = { ...profile, updatedAt: new Date() }
      } else {
        profiles.push({
          ...profile,
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }

      await this.storage.set(STORAGE_KEYS.PROFILES, profiles)
      return true
    } catch (error) {
      console.error("Error saving profile:", error)
      return false
    }
  }

  /**
   * Delete a profile from storage
   */
  async deleteProfile(profileId: string): Promise<boolean> {
    try {
      const profiles = await this.getProfiles()
      const filteredProfiles = profiles.filter((p) => p.id !== profileId)

      await this.storage.set(STORAGE_KEYS.PROFILES, filteredProfiles)

      // Clear last used profile if it was deleted
      const lastUsed = await this.getLastUsedProfile()
      if (lastUsed === profileId) {
        await this.setLastUsedProfile(null)
      }

      return true
    } catch (error) {
      console.error("Error deleting profile:", error)
      return false
    }
  }

  /**
   * Get profile by ID
   */
  async getProfile(profileId: string): Promise<Profile | null> {
    try {
      const profiles = await this.getProfiles()
      return profiles.find((p) => p.id === profileId) || null
    } catch (error) {
      console.error("Error getting profile:", error)
      return null
    }
  }

  /**
   * Get default profile
   */
  async getDefaultProfile(): Promise<Profile | null> {
    try {
      const profiles = await this.getProfiles()
      return profiles.find((p) => p.isDefault) || null
    } catch (error) {
      console.error("Error getting default profile:", error)
      return null
    }
  }

  /**
   * Set profile as default
   */
  async setDefaultProfile(profileId: string): Promise<boolean> {
    try {
      const profiles = await this.getProfiles()

      // Remove default from all profiles
      profiles.forEach((p) => (p.isDefault = false))

      // Set new default
      const targetProfile = profiles.find((p) => p.id === profileId)
      if (targetProfile) {
        targetProfile.isDefault = true
        await this.storage.set(STORAGE_KEYS.PROFILES, profiles)
        return true
      }

      return false
    } catch (error) {
      console.error("Error setting default profile:", error)
      return false
    }
  }

  /**
   * Get application settings
   */
  async getSettings(): Promise<AppSettings> {
    try {
      const settings = (await this.storage.get(STORAGE_KEYS.SETTINGS)) as
        | Partial<AppSettings>
        | undefined
      return { ...DEFAULT_SETTINGS, ...(settings || {}) }
    } catch (error) {
      console.error("Error getting settings:", error)
      return DEFAULT_SETTINGS
    }
  }

  /**
   * Save application settings
   */
  async saveSettings(settings: Partial<AppSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getSettings()
      const updatedSettings = { ...currentSettings, ...settings }

      await this.storage.set(STORAGE_KEYS.SETTINGS, updatedSettings)
      return true
    } catch (error) {
      console.error("Error saving settings:", error)
      return false
    }
  }

  /**
   * Get last used profile ID
   */
  async getLastUsedProfile(): Promise<string | null> {
    try {
      return (await this.storage.get(STORAGE_KEYS.LAST_USED_PROFILE)) || null
    } catch (error) {
      console.error("Error getting last used profile:", error)
      return null
    }
  }

  /**
   * Set last used profile ID
   */
  async setLastUsedProfile(profileId: string | null): Promise<boolean> {
    try {
      if (profileId) {
        await this.storage.set(STORAGE_KEYS.LAST_USED_PROFILE, profileId)
      } else {
        await this.storage.remove(STORAGE_KEYS.LAST_USED_PROFILE)
      }
      return true
    } catch (error) {
      console.error("Error setting last used profile:", error)
      return false
    }
  }

  /**
   * Export all data
   */
  async exportData(): Promise<StorageData> {
    try {
      const [profiles, settings] = await Promise.all([
        this.getProfiles(),
        this.getSettings()
      ])

      return {
        profiles,
        settings,
        lastUsedProfile: (await this.getLastUsedProfile()) || undefined,
        version: EXTENSION_INFO.VERSION
      }
    } catch (error) {
      console.error("Error exporting data:", error)
      throw new Error("Failed to export data")
    }
  }

  /**
   * Import data from backup
   */
  async importData(data: StorageData): Promise<boolean> {
    try {
      const { profiles, settings, lastUsedProfile } = data

      await Promise.all([
        this.storage.set(STORAGE_KEYS.PROFILES, profiles || []),
        this.storage.set(STORAGE_KEYS.SETTINGS, {
          ...DEFAULT_SETTINGS,
          ...settings
        }),
        lastUsedProfile
          ? this.setLastUsedProfile(lastUsedProfile)
          : Promise.resolve()
      ])

      return true
    } catch (error) {
      console.error("Error importing data:", error)
      return false
    }
  }

  /**
   * Clear all data
   */
  async clearAllData(): Promise<boolean> {
    try {
      await Promise.all([
        this.storage.remove(STORAGE_KEYS.PROFILES),
        this.storage.remove(STORAGE_KEYS.SETTINGS),
        this.storage.remove(STORAGE_KEYS.LAST_USED_PROFILE),
        this.storage.remove(STORAGE_KEYS.STATION_CACHE)
      ])
      return true
    } catch (error) {
      console.error("Error clearing data:", error)
      return false
    }
  }

  /**
   * Check if profile name exists
   */
  async profileNameExists(name: string, excludeId?: string): Promise<boolean> {
    try {
      const profiles = await this.getProfiles()
      return profiles.some(
        (p) =>
          p.name.toLowerCase() === name.toLowerCase() &&
          (!excludeId || p.id !== excludeId)
      )
    } catch (error) {
      console.error("Error checking profile name:", error)
      return false
    }
  }

  /**
   * Get storage statistics
   */
  async getStorageStats(): Promise<{
    profileCount: number
    totalSize: number
    lastUpdated: Date | null
  }> {
    try {
      const profiles = await this.getProfiles()
      const dataSize = JSON.stringify({
        profiles,
        settings: await this.getSettings()
      }).length
      const lastUpdated = profiles.reduce(
        (latest, profile) => {
          const profileUpdated = new Date(profile.updatedAt)
          return !latest || profileUpdated > latest ? profileUpdated : latest
        },
        null as Date | null
      )

      return {
        profileCount: profiles.length,
        totalSize: dataSize,
        lastUpdated
      }
    } catch (error) {
      console.error("Error getting storage stats:", error)
      return {
        profileCount: 0,
        totalSize: 0,
        lastUpdated: null
      }
    }
  }
}

// Export singleton instance
export const storageManager = StorageManager.getInstance()
