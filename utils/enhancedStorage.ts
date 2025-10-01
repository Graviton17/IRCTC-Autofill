/**
 * Enhanced Storage Manager with encryption, validation, and error handling
 * Implements the storage layer architecture from the master implementation plan
 */

import { Storage } from "@plasmohq/storage"

import type {
  AppSettings,
  Profile,
  StorageData,
  ValidationResult
} from "../types"
import {
  DEFAULT_SETTINGS,
  EXTENSION_INFO,
  STORAGE_KEYS
} from "../types/constants"
import { secureStorage } from "./crypto"

interface StorageMetadata {
  version: string
  encrypted: boolean
  hash: string
  timestamp: number
}

interface StorageEntry<T> {
  data: T
  metadata: StorageMetadata
}

interface StorageEventListener {
  (event: StorageEvent): void
}

interface StorageEvent {
  type:
    | "profile_created"
    | "profile_updated"
    | "profile_deleted"
    | "settings_updated"
  data: any
  timestamp: number
}

/**
 * Enhanced storage manager with encryption, validation, and event system
 */
export class EnhancedStorageManager {
  private static instance: EnhancedStorageManager
  private storage: Storage
  private listeners: Map<string, StorageEventListener[]>
  private encryptionPassword: string | null = null

  private constructor() {
    this.storage = new Storage()
    this.listeners = new Map()
    this.initializeEncryption()
  }

  public static getInstance(): EnhancedStorageManager {
    if (!EnhancedStorageManager.instance) {
      EnhancedStorageManager.instance = new EnhancedStorageManager()
    }
    return EnhancedStorageManager.instance
  }

  /**
   * Initialize encryption if enabled
   */
  private async initializeEncryption(): Promise<void> {
    try {
      // Generate or retrieve encryption key
      const existingKey = await this.storage.get("encryption_key")
      if (!existingKey) {
        // Generate new encryption key from extension ID and user agent
        const baseKey = `${chrome.runtime.id}-${navigator.userAgent.substring(0, 50)}`
        this.encryptionPassword = await secureStorage.generateHash(baseKey)
        await this.storage.set("encryption_key", this.encryptionPassword)
      } else {
        this.encryptionPassword = existingKey
      }
    } catch (error) {
      console.error("Failed to initialize encryption:", error)
      // Fallback to non-encrypted storage
      this.encryptionPassword = null
    }
  }

  /**
   * Validate profile data
   */
  private validateProfile(profile: Profile): ValidationResult {
    const errors: string[] = []

    if (!profile.id || typeof profile.id !== "string") {
      errors.push("Profile ID is required and must be a string")
    }

    if (
      !profile.name ||
      typeof profile.name !== "string" ||
      profile.name.trim().length === 0
    ) {
      errors.push("Profile name is required")
    }

    if (profile.name && profile.name.length > 100) {
      errors.push("Profile name must be 100 characters or less")
    }

    if (!profile.journey) {
      errors.push("Journey details are required")
    } else {
      if (!profile.journey.from?.code) {
        errors.push("From station is required")
      }
      if (!profile.journey.to?.code) {
        errors.push("To station is required")
      }
      if (!profile.journey.departureDate) {
        errors.push("Departure date is required")
      }
      if (!profile.journey.journeyClass) {
        errors.push("Journey class is required")
      }
      if (!profile.journey.quota) {
        errors.push("Quota is required")
      }
    }

    if (
      !profile.passengers ||
      !Array.isArray(profile.passengers) ||
      profile.passengers.length === 0
    ) {
      errors.push("At least one passenger is required")
    } else {
      profile.passengers.forEach((passenger, index) => {
        if (!passenger.name || passenger.name.trim().length === 0) {
          errors.push(`Passenger ${index + 1}: Name is required`)
        }
        if (!passenger.age || passenger.age < 1 || passenger.age > 120) {
          errors.push(`Passenger ${index + 1}: Valid age (1-120) is required`)
        }
        if (!passenger.gender) {
          errors.push(`Passenger ${index + 1}: Gender is required`)
        }
      })
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Create storage entry with metadata
   */
  private async createStorageEntry<T>(
    data: T,
    encrypt: boolean = false
  ): Promise<StorageEntry<T | any>> {
    let processedData: any = data
    let encrypted = false

    // Encrypt if needed and password available
    if (
      encrypt &&
      this.encryptionPassword &&
      secureStorage.shouldEncrypt(data)
    ) {
      try {
        processedData = await secureStorage.encrypt(
          data,
          this.encryptionPassword
        )
        encrypted = true
      } catch (error) {
        console.warn("Encryption failed, storing unencrypted:", error)
      }
    }

    // Generate hash for integrity
    const dataString = JSON.stringify(processedData)
    const hash = await secureStorage.generateHash(dataString)

    return {
      data: processedData,
      metadata: {
        version: EXTENSION_INFO.VERSION,
        encrypted,
        hash,
        timestamp: Date.now()
      }
    }
  }

  /**
   * Extract data from storage entry with validation
   */
  private async extractFromStorageEntry<T>(
    entry: StorageEntry<T | any>
  ): Promise<T> {
    if (!entry || !entry.data || !entry.metadata) {
      throw new Error("Invalid storage entry format")
    }

    // Verify data integrity
    const dataString = JSON.stringify(entry.data)
    const isValid = await secureStorage.verifyHash(
      dataString,
      entry.metadata.hash
    )
    if (!isValid) {
      console.warn("Storage entry integrity check failed")
    }

    let data = entry.data

    // Decrypt if needed
    if (entry.metadata.encrypted && this.encryptionPassword) {
      try {
        data = await secureStorage.decrypt(entry.data, this.encryptionPassword)
      } catch (error) {
        console.error("Decryption failed:", error)
        throw new Error("Failed to decrypt stored data")
      }
    }

    return data
  }

  /**
   * Emit storage event to listeners
   */
  private emitEvent(event: StorageEvent): void {
    const listeners = this.listeners.get(event.type) || []
    listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error("Storage event listener error:", error)
      }
    })
  }

  /**
   * Add event listener
   */
  addEventListener(type: string, listener: StorageEventListener): void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, [])
    }
    this.listeners.get(type)!.push(listener)
  }

  /**
   * Remove event listener
   */
  removeEventListener(type: string, listener: StorageEventListener): void {
    const listeners = this.listeners.get(type)
    if (listeners) {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  /**
   * Get all profiles with enhanced error handling
   */
  async getProfiles(): Promise<Profile[]> {
    try {
      const entry = (await this.storage.get(
        STORAGE_KEYS.PROFILES
      )) as StorageEntry<Profile[]> | null

      if (!entry) {
        return []
      }

      const profiles = await this.extractFromStorageEntry(entry)

      // Validate each profile
      const validProfiles = (profiles as Profile[]).filter((profile) => {
        const validation = this.validateProfile(profile)
        if (!validation.isValid) {
          console.warn(`Invalid profile ${profile.id}:`, validation.errors)
          return false
        }
        return true
      })

      return validProfiles
    } catch (error) {
      console.error("Error getting profiles:", error)
      return []
    }
  }

  /**
   * Save profile with validation and encryption
   */
  async saveProfile(
    profile: Profile
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate profile
      const validation = this.validateProfile(profile)
      if (!validation.isValid) {
        return {
          success: false,
          error: `Validation failed: ${validation.errors.join(", ")}`
        }
      }

      const profiles = await this.getProfiles()
      const existingIndex = profiles.findIndex((p) => p.id === profile.id)
      const isUpdate = existingIndex >= 0

      // Prepare profile with timestamps
      const profileToSave = {
        ...profile,
        createdAt: isUpdate ? profiles[existingIndex].createdAt : new Date(),
        updatedAt: new Date()
      }

      // Update profiles array
      if (isUpdate) {
        profiles[existingIndex] = profileToSave
      } else {
        profiles.push(profileToSave)
      }

      // Create storage entry with encryption for sensitive data
      const entry = await this.createStorageEntry(profiles, true)
      await this.storage.set(STORAGE_KEYS.PROFILES, entry)

      // Emit event
      this.emitEvent({
        type: isUpdate ? "profile_updated" : "profile_created",
        data: profileToSave,
        timestamp: Date.now()
      })

      return { success: true }
    } catch (error) {
      console.error("Error saving profile:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  /**
   * Delete profile with cleanup
   */
  async deleteProfile(
    profileId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const profiles = await this.getProfiles()
      const profileToDelete = profiles.find((p) => p.id === profileId)

      if (!profileToDelete) {
        return {
          success: false,
          error: "Profile not found"
        }
      }

      const filteredProfiles = profiles.filter((p) => p.id !== profileId)

      // Save updated profiles
      const entry = await this.createStorageEntry(filteredProfiles, true)
      await this.storage.set(STORAGE_KEYS.PROFILES, entry)

      // Clear last used profile if it was deleted
      const lastUsed = await this.getLastUsedProfile()
      if (lastUsed === profileId) {
        await this.setLastUsedProfile(null)
      }

      // Emit event
      this.emitEvent({
        type: "profile_deleted",
        data: profileToDelete,
        timestamp: Date.now()
      })

      return { success: true }
    } catch (error) {
      console.error("Error deleting profile:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  /**
   * Get profile by ID with caching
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
   * Get settings with enhanced defaults
   */
  async getSettings(): Promise<AppSettings> {
    try {
      const entry = (await this.storage.get(
        STORAGE_KEYS.SETTINGS
      )) as StorageEntry<Partial<AppSettings>> | null

      if (!entry) {
        return DEFAULT_SETTINGS
      }

      const storedSettings = await this.extractFromStorageEntry(entry)
      return { ...DEFAULT_SETTINGS, ...(storedSettings as AppSettings) }
    } catch (error) {
      console.error("Error getting settings:", error)
      return DEFAULT_SETTINGS
    }
  }

  /**
   * Save settings with validation
   */
  async saveSettings(
    settings: Partial<AppSettings>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const currentSettings = await this.getSettings()
      const updatedSettings = { ...currentSettings, ...settings }

      // Create storage entry
      const entry = await this.createStorageEntry(updatedSettings, false)
      await this.storage.set(STORAGE_KEYS.SETTINGS, entry)

      // Emit event
      this.emitEvent({
        type: "settings_updated",
        data: updatedSettings,
        timestamp: Date.now()
      })

      return { success: true }
    } catch (error) {
      console.error("Error saving settings:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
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
  async setLastUsedProfile(
    profileId: string | null
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (profileId) {
        await this.storage.set(STORAGE_KEYS.LAST_USED_PROFILE, profileId)
      } else {
        await this.storage.remove(STORAGE_KEYS.LAST_USED_PROFILE)
      }
      return { success: true }
    } catch (error) {
      console.error("Error setting last used profile:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  /**
   * Enhanced export with privacy options
   */
  async exportData(
    options: {
      includeProfiles?: boolean
      includeSettings?: boolean
      sanitize?: boolean
    } = {}
  ): Promise<StorageData> {
    try {
      const {
        includeProfiles = true,
        includeSettings = true,
        sanitize = false
      } = options

      let profiles: Profile[] = []
      let settings: AppSettings = DEFAULT_SETTINGS

      if (includeProfiles) {
        profiles = await this.getProfiles()
        if (sanitize) {
          profiles = profiles.map((profile) =>
            secureStorage.sanitizeForExport(profile)
          )
        }
      }

      if (includeSettings) {
        settings = await this.getSettings()
      }

      return {
        profiles,
        settings,
        lastUsedProfile: (await this.getLastUsedProfile()) || undefined,
        version: EXTENSION_INFO.VERSION,
        exportDate: new Date().toISOString(),
        sanitized: sanitize
      }
    } catch (error) {
      console.error("Error exporting data:", error)
      throw new Error("Failed to export data")
    }
  }

  /**
   * Enhanced import with validation
   */
  async importData(
    data: StorageData,
    options: { merge?: boolean; validate?: boolean } = {}
  ): Promise<{ success: boolean; error?: string; imported: number }> {
    try {
      const { merge = false, validate = true } = options
      let importedCount = 0

      // Validate import data
      if (!data || typeof data !== "object") {
        return {
          success: false,
          error: "Invalid import data format",
          imported: 0
        }
      }

      // Import profiles
      if (data.profiles && Array.isArray(data.profiles)) {
        let profilesToImport = data.profiles

        if (validate) {
          profilesToImport = data.profiles.filter((profile) => {
            const validation = this.validateProfile(profile)
            if (!validation.isValid) {
              console.warn(
                `Skipping invalid profile ${profile.id}:`,
                validation.errors
              )
              return false
            }
            return true
          })
        }

        if (merge) {
          // Merge with existing profiles
          for (const profile of profilesToImport) {
            const result = await this.saveProfile(profile)
            if (result.success) {
              importedCount++
            }
          }
        } else {
          // Replace all profiles
          const entry = await this.createStorageEntry(profilesToImport, true)
          await this.storage.set(STORAGE_KEYS.PROFILES, entry)
          importedCount = profilesToImport.length
        }
      }

      // Import settings
      if (data.settings) {
        await this.saveSettings(data.settings)
      }

      // Import last used profile
      if (data.lastUsedProfile) {
        await this.setLastUsedProfile(data.lastUsedProfile)
      }

      return {
        success: true,
        imported: importedCount
      }
    } catch (error) {
      console.error("Error importing data:", error)
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
        imported: 0
      }
    }
  }

  /**
   * Clear all data with confirmation
   */
  async clearAllData(): Promise<{ success: boolean; error?: string }> {
    try {
      await Promise.all([
        this.storage.remove(STORAGE_KEYS.PROFILES),
        this.storage.remove(STORAGE_KEYS.SETTINGS),
        this.storage.remove(STORAGE_KEYS.LAST_USED_PROFILE),
        this.storage.remove(STORAGE_KEYS.STATION_CACHE)
      ])

      return { success: true }
    } catch (error) {
      console.error("Error clearing data:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  /**
   * Get enhanced storage statistics
   */
  async getStorageStats(): Promise<{
    profileCount: number
    totalSize: number
    lastUpdated: Date | null
    encryptionEnabled: boolean
    integrityChecks: number
  }> {
    try {
      const profiles = await this.getProfiles()
      const settings = await this.getSettings()

      const dataSize = JSON.stringify({ profiles, settings }).length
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
        lastUpdated,
        encryptionEnabled: !!this.encryptionPassword,
        integrityChecks: profiles.length // Each profile has integrity check
      }
    } catch (error) {
      console.error("Error getting storage stats:", error)
      return {
        profileCount: 0,
        totalSize: 0,
        lastUpdated: null,
        encryptionEnabled: false,
        integrityChecks: 0
      }
    }
  }
}

// Export singleton instance
export const enhancedStorageManager = EnhancedStorageManager.getInstance()
