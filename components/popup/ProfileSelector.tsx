import { Plus, Settings, User } from "lucide-react"
import React, { useEffect, useState } from "react"

import { useProfiles } from "../../hooks"
import type { Profile, SelectOption } from "../../types"
import { cn } from "../../utils"
import { Badge, Button, Dropdown, LoadingSpinner } from "../common"

interface ProfileSelectorProps {
  selectedProfileId: string | null
  onProfileSelect: (profileId: string | null) => void
  onNewProfile: () => void
  onManageProfiles: () => void
  className?: string
}

/**
 * ProfileSelector component for the popup
 * Allows users to select, create, and manage profiles
 */
export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  selectedProfileId,
  onProfileSelect,
  onNewProfile,
  onManageProfiles,
  className
}) => {
  const { profiles, loading, error } = useProfiles()
  const [dropdownOptions, setDropdownOptions] = useState<SelectOption[]>([])

  // Convert profiles to dropdown options
  useEffect(() => {
    const options: SelectOption[] = profiles.map((profile) => ({
      value: profile.id,
      label: profile.name,
      disabled: false
    }))

    // Add "No Profile" option at the beginning
    options.unshift({
      value: "",
      label: "No Profile Selected",
      disabled: false
    })

    setDropdownOptions(options)
  }, [profiles])

  // Get selected profile
  const selectedProfile = profiles.find((p) => p.id === selectedProfileId)

  // Handle profile selection
  const handleProfileChange = (profileId: string) => {
    onProfileSelect(profileId || null)
  }

  if (loading) {
    return (
      <div className={cn("p-4 text-center", className)}>
        <LoadingSpinner size="sm" text="Loading profiles..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className={cn("p-4", className)}>
        <div className="text-center text-error-600 text-sm">
          <p>Failed to load profiles</p>
          <p className="text-xs text-secondary-500 mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Profile Selection */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-secondary-700">
            Select Profile
          </label>
          {selectedProfile?.isDefault && (
            <Badge variant="info" size="sm">
              Default
            </Badge>
          )}
        </div>

        <Dropdown
          options={dropdownOptions}
          value={selectedProfileId || ""}
          onChange={handleProfileChange}
          placeholder="Choose a profile"
          className="w-full"
        />
      </div>

      {/* Profile Info */}
      {selectedProfile && (
        <div className="bg-secondary-50 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-secondary-600" />
            <span className="text-sm font-medium text-secondary-900">
              {selectedProfile.name}
            </span>
          </div>

          <div className="text-xs text-secondary-600 space-y-1">
            <div className="flex justify-between">
              <span>Journey:</span>
              <span>
                {selectedProfile.journey.from.name} →{" "}
                {selectedProfile.journey.to.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Passengers:</span>
              <span>{selectedProfile.passengers.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Class:</span>
              <span>{selectedProfile.journey.journeyClass}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onNewProfile}
          className="flex-1">
          <Plus className="h-4 w-4 mr-1" />
          New Profile
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onManageProfiles}
          className="flex-shrink-0">
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      {/* Quick Stats */}
      {profiles.length > 0 && (
        <div className="text-xs text-secondary-500 text-center">
          {profiles.length} profile{profiles.length !== 1 ? "s" : ""} available
        </div>
      )}
    </div>
  )
}
