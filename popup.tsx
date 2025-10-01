import React, { useCallback, useEffect, useState } from "react"

import {
  Card,
  Dropdown,
  ErrorBoundary,
  LoadingSpinner
} from "./components/common"
import { ActionButtons, JourneyForm, PassengerForm } from "./components/popup"
import EnhancedProfileSelector from "./components/popup/EnhancedProfileSelector"
import {
  AppProvider,
  useCurrentProfile,
  useFormData,
  useGlobalState
} from "./contexts"
import {
  useAutofill,
  useForm,
  useNotifications,
  useProfiles,
  useSettings
} from "./hooks"
import type { JourneyDetails, Passenger, Profile } from "./types"
import { validateJourneyDetails, validatePassenger } from "./utils"

import "./styles/globals.css"

function PopupContent() {
  // Use shared state
  const {
    currentProfile,
    currentProfileId,
    setCurrentProfile,
    loadProfileData
  } = useCurrentProfile()
  const {
    journeyData,
    passengers,
    hasUnsavedChanges,
    setJourneyData,
    setPassengers,
    resetFormData,
    setUnsavedChanges
  } = useFormData()
  const { profiles, settings, loading, error, setError } = useGlobalState()

  // Hooks for specific functionality
  const { saveProfile } = useProfiles()
  const { autofill, loading: isAutofilling } = useAutofill()
  const { addNotification } = useNotifications()

  // Local state for UI
  const [errors, setErrors] = useState<Record<string, any>>({})
  const [isSaving, setSaving] = useState(false)

  // Form validation helper
  const validateFormData = useCallback(() => {
    const validationErrors: Record<string, any> = {}

    // Validate journey
    if (journeyData) {
      const journeyErrors = validateJourneyDetails(journeyData)
      if (journeyErrors.length > 0) {
        validationErrors.journey = journeyErrors
          .map((e) => e.message)
          .join(", ")
      }
    }

    // Validate passengers
    if (passengers.length > 0) {
      const passengerErrors: Record<string, Record<string, string>> = {}
      passengers.forEach((passenger) => {
        const errors = validatePassenger(passenger)
        if (errors.length > 0) {
          passengerErrors[passenger.id] = errors.reduce(
            (acc, err) => {
              acc[err.field] = err.message
              return acc
            },
            {} as Record<string, string>
          )
        }
      })
      if (Object.keys(passengerErrors).length > 0) {
        validationErrors.passengers = passengerErrors
      }
    }

    return validationErrors
  }, [journeyData, passengers])

  // Form validation
  const formErrors = validateFormData()
  const isValid = Object.keys(formErrors).length === 0

  // Load profile data when current profile changes
  useEffect(() => {
    if (currentProfile) {
      loadProfileData(currentProfile)
      setErrors({})
    } else {
      // Clear form when no profile selected
      resetFormData()
      setErrors({})
    }
  }, [currentProfile, loadProfileData, resetFormData])

  // Track unsaved changes
  useEffect(() => {
    if (currentProfile) {
      const hasChanges =
        JSON.stringify(journeyData) !==
          JSON.stringify(currentProfile.journey) ||
        JSON.stringify(passengers) !== JSON.stringify(currentProfile.passengers)
      setUnsavedChanges(hasChanges)
    } else {
      // Has changes if any data exists
      const hasData =
        Object.keys(journeyData).length > 0 || passengers.length > 0
      setUnsavedChanges(hasData)
    }
  }, [journeyData, passengers, currentProfile, setUnsavedChanges])

  // Handlers
  const handleJourneyChange = useCallback(
    (journey: Partial<JourneyDetails>) => {
      setJourneyData(journey)
      // Clear journey-related errors
      setErrors((prev) => ({ ...prev, journey: undefined }))
    },
    []
  )

  const handlePassengersChange = useCallback(
    (updatedPassengers: Passenger[]) => {
      setPassengers(updatedPassengers)
      // Clear passenger-related errors
      setErrors((prev) => ({ ...prev, passengers: undefined }))
    },
    []
  )

  const handleSaveProfile = useCallback(async () => {
    setSaving(true)
    try {
      // Validate form first
      const validationErrors = validateFormData()
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors)
        addNotification({
          title: "Validation Error",
          message: "Please fix validation errors before saving",
          type: "error"
        })
        return
      }

      if (currentProfile) {
        // Update existing profile
        const updatedProfile: Profile = {
          ...currentProfile,
          journey: journeyData as JourneyDetails,
          passengers,
          updatedAt: new Date()
        }
        await saveProfile(updatedProfile)
        addNotification({
          title: "Success",
          message: "Profile updated successfully",
          type: "success"
        })
      } else {
        // Create new profile
        const profileName = `Profile ${new Date().toLocaleDateString()}`
        const newProfile: Profile = {
          id: `profile_${Date.now()}`, // Generate simple ID
          name: profileName,
          isDefault: profiles.length === 0, // First profile is default
          createdAt: new Date(),
          updatedAt: new Date(),
          journey: journeyData as JourneyDetails,
          passengers
        }
        await saveProfile(newProfile)
        setCurrentProfile(newProfile.id)
        addNotification({
          title: "Success",
          message: "New profile created successfully",
          type: "success"
        })
      }

      setUnsavedChanges(false)
      setErrors({})
    } catch (error) {
      console.error("Failed to save profile:", error)
      addNotification({
        title: "Error",
        message: "Failed to save profile",
        type: "error"
      })
    } finally {
      setSaving(false)
    }
  }, [
    currentProfile,
    journeyData,
    passengers,
    validateFormData,
    saveProfile,
    addNotification,
    profiles.length
  ])

  const handleAutofill = useCallback(async () => {
    try {
      // Validate form first
      const validationErrors = validateFormData()
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors)
        addNotification({
          title: "Validation Error",
          message: "Please complete the form before autofilling",
          type: "error"
        })
        return
      }

      // Create profile object for autofill
      const profileData: Profile = currentProfile || {
        id: "temp",
        name: "Temporary",
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        journey: journeyData as JourneyDetails,
        passengers
      }

      // Start autofill process
      await autofill(profileData)

      addNotification({
        title: "Success",
        message: "Autofill completed successfully",
        type: "success"
      })
    } catch (error) {
      console.error("Autofill failed:", error)
      addNotification({
        title: "Error",
        message: "Autofill failed. Please try again.",
        type: "error"
      })
    }
  }, [
    journeyData,
    passengers,
    validateFormData,
    autofill,
    addNotification,
    currentProfile
  ])

  const handleOpenOptions = useCallback(() => {
    // Open options page
    chrome.runtime.openOptionsPage()
  }, [])

  // Check if form is valid
  const canSubmit: boolean = Boolean(
    isValid &&
      journeyData.from &&
      journeyData.to &&
      journeyData.departureDate &&
      passengers.length > 0 &&
      passengers.every((p) => p.name && p.age && p.gender)
  )

  if (loading) {
    return (
      <div className="w-80 h-96 flex items-center justify-center bg-white">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <div className="mt-2 text-sm text-gray-600">Loading profiles...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-80 bg-white">
      <div className="p-4 space-y-4">
        {/* Profile Selection */}
        <div className="space-y-2">
          <label
            htmlFor="profile-select"
            className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
            Select Profile
          </label>
          <EnhancedProfileSelector
            selectedProfileId={currentProfileId}
            onProfileSelect={(id) => setCurrentProfile(id || null)}
            onNewProfile={() => {
              setCurrentProfile(null)
              resetFormData()
            }}
            onManageProfiles={handleOpenOptions}
          />
        </div>

        {/* Profile Name Input */}
        {!currentProfile && (
          <div className="space-y-2">
            <label
              htmlFor="profile-name"
              className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
              Profile Name *
            </label>
            <input
              id="profile-name"
              type="text"
              value={
                (currentProfile as Profile | null)?.name ||
                `Profile ${new Date().toLocaleDateString()}`
              }
              placeholder="e.g., Family Trip to Kerala"
              maxLength={50}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
              readOnly
            />
            <div className="flex justify-end">
              <span className="text-xs text-gray-500">
                {((currentProfile as Profile | null)?.name || "").length}/50
              </span>
            </div>
          </div>
        )}

        {/* Journey Details */}
        <JourneyForm
          value={journeyData}
          onChange={handleJourneyChange}
          errors={errors.journey}
        />

        {/* Passengers */}
        <PassengerForm
          passengers={passengers}
          onChange={handlePassengersChange}
          errors={errors.passengers}
        />

        {/* Action Buttons */}
        <ActionButtons
          onAutofill={handleAutofill}
          onSaveProfile={handleSaveProfile}
          onOpenOptions={handleOpenOptions}
          isAutofilling={isAutofilling}
          isSaving={isSaving}
          isFormValid={canSubmit}
        />

        {/* Error Display */}
        {Object.keys(formErrors).length > 0 && (
          <div
            className="bg-red-50 border border-red-200 rounded-md p-3"
            role="alert">
            <div className="text-sm text-red-800">
              <div className="font-medium mb-1">
                Please fix the following errors:
              </div>
              <ul className="list-disc list-inside space-y-1">
                {Object.entries(formErrors).map(([field, error]) => (
                  <li key={field}>{String(error)}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function IndexPopup() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <PopupContent />
      </AppProvider>
    </ErrorBoundary>
  )
}
