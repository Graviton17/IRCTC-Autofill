import {
  ArrowRight,
  Calendar,
  Clock,
  Copy,
  Edit,
  Plus,
  Search,
  Trash2,
  Users,
  X
} from "lucide-react"
import React, { useCallback, useMemo, useState } from "react"

import { useNotifications, useProfiles } from "../../hooks"
import type {
  BerthPreference,
  Gender,
  JourneyDetails,
  Passenger,
  Profile,
  QuotaType,
  TrainClass
} from "../../types"
import { cn, formatRelativeTime, generateId } from "../../utils"
import { Badge, Button, Card, Dropdown, Input, LoadingSpinner } from "../common"

interface ProfileManagementProps {}

type SortOption = "name" | "date" | "usage"

// Profile Editor Modal Component
interface ProfileEditorProps {
  profile: Profile | null
  isOpen: boolean
  onClose: () => void
  onSave: (profile: Profile) => void
}

const ProfileEditor: React.FC<ProfileEditorProps> = ({
  profile,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Profile>(
    profile || {
      id: generateId(),
      name: "",
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      journey: {
        from: { code: "", name: "" },
        to: { code: "", name: "" },
        departureDate: "",
        journeyClass: "" as TrainClass,
        quota: "" as QuotaType,
        isReturnJourney: false
      },
      passengers: [
        {
          id: generateId(),
          name: "",
          age: 0,
          gender: "" as Gender,
          berth: "" as BerthPreference,
          nationality: "IN",
          isChild: false,
          isPrimaryPassenger: true
        }
      ],
      usageCount: 0
    }
  )
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({})
  const [isSaving, setIsSaving] = useState(false)

  React.useEffect(() => {
    if (profile) {
      setFormData(profile)
    }
  }, [profile])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave({
        ...formData,
        updatedAt: new Date()
      })
      onClose()
    } catch (error) {
      console.error("Failed to save profile:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const addPassenger = () => {
    setFormData({
      ...formData,
      passengers: [
        ...formData.passengers,
        {
          id: generateId(),
          name: "",
          age: 0,
          gender: "" as Gender,
          berth: "" as BerthPreference,
          nationality: "IN",
          isChild: false,
          isPrimaryPassenger: false
        }
      ]
    })
  }

  const removePassenger = (passengerId: string) => {
    setFormData({
      ...formData,
      passengers: formData.passengers.filter((p) => p.id !== passengerId)
    })
  }

  const updatePassenger = (
    passengerId: string,
    updates: Partial<Passenger>
  ) => {
    setFormData({
      ...formData,
      passengers: formData.passengers.map((p) =>
        p.id === passengerId ? { ...p, ...updates } : p
      )
    })
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          aria-hidden="true"
          onClick={onClose}></div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true">
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h3
              className="text-lg leading-6 font-medium text-gray-900"
              id="modal-title">
              {profile ? "Edit Profile" : "Create New Profile"}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
              aria-label="Close">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-6 max-h-96 overflow-y-auto">
            {/* Profile Name */}
            <div className="space-y-2">
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-gray-700">
                Profile Name *
              </label>
              <input
                id="profile-name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., Family Trip to Kerala"
                maxLength={50}
              />
              {validationErrors.name && (
                <span className="text-sm text-red-500">
                  {validationErrors.name}
                </span>
              )}
            </div>

            {/* Journey Details */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-gray-900">
                Journey Details
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="from-station"
                    className="block text-sm font-medium text-gray-700">
                    From Station *
                  </label>
                  <input
                    id="from-station"
                    type="text"
                    value={formData.journey.from?.code || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journey: {
                          ...formData.journey,
                          from: { code: e.target.value.toUpperCase(), name: "" }
                        }
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 uppercase"
                    placeholder="NDLS"
                    maxLength={5}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="to-station"
                    className="block text-sm font-medium text-gray-700">
                    To Station *
                  </label>
                  <input
                    id="to-station"
                    type="text"
                    value={formData.journey.to?.code || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journey: {
                          ...formData.journey,
                          to: { code: e.target.value.toUpperCase(), name: "" }
                        }
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 uppercase"
                    placeholder="BSB"
                    maxLength={5}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="train-class"
                    className="block text-sm font-medium text-gray-700">
                    Class *
                  </label>
                  <select
                    id="train-class"
                    value={formData.journey.journeyClass || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journey: {
                          ...formData.journey,
                          journeyClass: e.target.value as TrainClass
                        }
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white">
                    <option value="">Select Class</option>
                    <option value="SL">Sleeper (SL)</option>
                    <option value="3A">AC 3 Tier (3A)</option>
                    <option value="2A">AC 2 Tier (2A)</option>
                    <option value="1A">AC First Class (1A)</option>
                    <option value="CC">Chair Car (CC)</option>
                    <option value="EC">Executive Chair Car (EC)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="quota"
                    className="block text-sm font-medium text-gray-700">
                    Quota *
                  </label>
                  <select
                    id="quota"
                    value={formData.journey.quota || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journey: {
                          ...formData.journey,
                          quota: e.target.value as QuotaType
                        }
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white">
                    <option value="">Select Quota</option>
                    <option value="GENERAL">General</option>
                    <option value="LADIES">Ladies</option>
                    <option value="LOWER_BERTH">Lower Berth</option>
                    <option value="PERSON_WITH_DISABILITY">
                      Person with Disability
                    </option>
                    <option value="SENIOR_CITIZEN">Senior Citizen</option>
                    <option value="TATKAL">Tatkal</option>
                    <option value="PREMIUM_TATKAL">Premium Tatkal</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Passengers */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">
                  Passengers
                </h4>
                <button
                  type="button"
                  onClick={addPassenger}
                  disabled={formData.passengers.length >= 6}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Passenger
                </button>
              </div>

              {formData.passengers.map((passenger, index) => (
                <div
                  key={passenger.id}
                  className="border border-gray-300 rounded-md p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-medium text-gray-900">
                      Passenger {index + 1}
                    </h5>
                    {formData.passengers.length > 1 && (
                      <button
                        type="button"
                        title="Remove this passenger"
                        onClick={() => removePassenger(passenger.id)}
                        className="text-red-500 hover:text-red-700">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={passenger.name || ""}
                        onChange={(e) =>
                          updatePassenger(passenger.id, {
                            name: e.target.value
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
                        placeholder="As per ID proof"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`age-${passenger.id}`}
                        className="block text-sm font-medium text-gray-700">
                        Age *
                      </label>
                      <input
                        id={`age-${passenger.id}`}
                        type="number"
                        title="Passenger age"
                        placeholder="Enter age"
                        value={passenger.age || ""}
                        onChange={(e) =>
                          updatePassenger(passenger.id, {
                            age: parseInt(e.target.value) || 0
                          })
                        }
                        min="1"
                        max="120"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`gender-${passenger.id}`}
                        className="block text-sm font-medium text-gray-700">
                        Gender *
                      </label>
                      <select
                        id={`gender-${passenger.id}`}
                        title="Select passenger gender"
                        value={passenger.gender || ""}
                        onChange={(e) =>
                          updatePassenger(passenger.id, {
                            gender: e.target.value as Gender
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm">
                        <option value="">Select Gender</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="TRANSGENDER">Transgender</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`berth-${passenger.id}`}
                        className="block text-sm font-medium text-gray-700">
                        Berth Preference
                      </label>
                      <select
                        id={`berth-${passenger.id}`}
                        title="Select berth preference"
                        value={passenger.berth || ""}
                        onChange={(e) =>
                          updatePassenger(passenger.id, {
                            berth: e.target.value as BerthPreference
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm">
                        <option value="">No Preference</option>
                        <option value="LOWER">Lower</option>
                        <option value="MIDDLE">Middle</option>
                        <option value="UPPER">Upper</option>
                        <option value="SIDE_LOWER">Side Lower</option>
                        <option value="SIDE_UPPER">Side Upper</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50">
              {isSaving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const ProfileManagement: React.FC<ProfileManagementProps> = () => {
  // Hooks
  const {
    profiles: initialProfiles,
    saveProfile,
    deleteProfile
  } = useProfiles()
  const { addNotification } = useNotifications()

  // State
  const [profiles] = useState(initialProfiles)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("date")
  const [selectedProfiles, setSelectedProfiles] = useState<Set<string>>(
    new Set()
  )
  const [isCreating, setIsCreating] = useState(false)

  // Sort options
  const sortOptions = [
    { value: "date", label: "Last Modified" },
    { value: "name", label: "Name" },
    { value: "usage", label: "Most Used" }
  ]

  // Filtered and sorted profiles
  const filteredProfiles = useMemo(() => {
    return profiles
      .filter((profile) => {
        const searchLower = searchTerm.toLowerCase()
        return (
          profile.name.toLowerCase().includes(searchLower) ||
          (typeof profile.journey?.from === "string"
            ? profile.journey.from
            : profile.journey?.from?.name
          )
            ?.toLowerCase()
            .includes(searchLower) ||
          (typeof profile.journey?.to === "string"
            ? profile.journey.to
            : profile.journey?.to?.name
          )
            ?.toLowerCase()
            .includes(searchLower)
        )
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "name":
            return a.name.localeCompare(b.name)
          case "date":
            return (
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )
          case "usage":
            return (b.usageCount || 0) - (a.usageCount || 0)
          default:
            return 0
        }
      })
  }, [profiles, searchTerm, sortBy])

  // Handlers
  const handleProfileSelect = useCallback(
    (profileId: string) => {
      const newSelection = new Set(selectedProfiles)
      if (newSelection.has(profileId)) {
        newSelection.delete(profileId)
      } else {
        newSelection.add(profileId)
      }
      setSelectedProfiles(newSelection)
    },
    [selectedProfiles]
  )

  const handleSelectAll = useCallback(() => {
    if (selectedProfiles.size === filteredProfiles.length) {
      setSelectedProfiles(new Set())
    } else {
      setSelectedProfiles(new Set(filteredProfiles.map((p) => p.id)))
    }
  }, [selectedProfiles.size, filteredProfiles])

  const handleDeleteProfile = useCallback(
    async (profileId: string) => {
      if (confirm("Are you sure you want to delete this profile?")) {
        try {
          await deleteProfile(profileId)
          addNotification({
            title: "Success",
            message: "Profile deleted successfully",
            type: "success"
          })
        } catch (error) {
          addNotification({
            title: "Error",
            message: "Failed to delete profile",
            type: "error"
          })
        }
      }
    },
    [deleteProfile, addNotification]
  )

  const handleBulkDelete = useCallback(async () => {
    if (
      confirm(
        `Are you sure you want to delete ${selectedProfiles.size} profile(s)?`
      )
    ) {
      try {
        await Promise.all(
          Array.from(selectedProfiles).map((id) => deleteProfile(id))
        )
        setSelectedProfiles(new Set())
        addNotification({
          title: "Success",
          message: `${selectedProfiles.size} profile(s) deleted successfully`,
          type: "success"
        })
      } catch (error) {
        addNotification({
          title: "Error",
          message: "Failed to delete some profiles",
          type: "error"
        })
      }
    }
  }, [selectedProfiles, deleteProfile, addNotification])

  const handleCreateProfile = useCallback(() => {
    setIsCreating(true)
    // Navigate to create profile form or open modal
    // For now, just close the creation state
    setTimeout(() => setIsCreating(false), 1000)
  }, [])

  return (
    <div className="space-y-6">
      {/* Controls Section */}
      <Card>
        <Card.Body>
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search profiles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                  aria-label="Search profiles"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Dropdown
                label="Sort by"
                options={sortOptions}
                value={sortBy}
                onChange={(value) => setSortBy(value as SortOption)}
                className="min-w-[140px]"
              />

              <Button
                variant="primary"
                size="sm"
                onClick={handleCreateProfile}
                disabled={isCreating}
                className="whitespace-nowrap">
                <Plus className="w-4 h-4 mr-2" />
                Create Profile
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Bulk Actions */}
      {selectedProfiles.size > 0 && (
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  {selectedProfiles.size} profile(s) selected
                </span>
                <Button variant="secondary" size="sm" onClick={handleSelectAll}>
                  {selectedProfiles.size === filteredProfiles.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    /* Handle bulk export */
                  }}>
                  Export Selected
                </Button>
                <Button variant="danger" size="sm" onClick={handleBulkDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Profiles Grid */}
      {filteredProfiles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProfiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isSelected={selectedProfiles.has(profile.id)}
              onSelect={handleProfileSelect}
              onEdit={(profile) => {
                /* Handle edit */
              }}
              onDelete={handleDeleteProfile}
              onDuplicate={(profile) => {
                /* Handle duplicate */
              }}
            />
          ))}
        </div>
      ) : (
        <Card>
          <Card.Body>
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? "No profiles found" : "No profiles yet"}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm
                  ? "Try adjusting your search terms."
                  : "Create your first profile to get started with autofill."}
              </p>
              {!searchTerm && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleCreateProfile}
                  disabled={isCreating}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Profile
                </Button>
              )}
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}

// Profile Card Component
interface ProfileCardProps {
  profile: Profile
  isSelected: boolean
  onSelect: (id: string) => void
  onEdit: (profile: Profile) => void
  onDelete: (id: string) => void
  onDuplicate: (profile: Profile) => void
}

const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate
}) => {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <Card
      className={cn(
        "relative transition-all duration-200",
        isSelected && "ring-2 ring-primary-500"
      )}>
      <Card.Body>
        {/* Selection checkbox */}
        <div className="absolute top-3 left-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(profile.id)}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            aria-label={`Select ${profile.name}`}
          />
        </div>

        {/* Profile name and menu */}
        <div className="flex items-start justify-between mb-3 pl-8">
          <h3
            className="font-medium text-gray-900 truncate flex-1 mr-2"
            title={profile.name}>
            {profile.name}
          </h3>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
              aria-label={`Profile actions for ${profile.name}`}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                <div className="py-1" role="menu">
                  <button
                    onClick={() => {
                      onEdit(profile)
                      setShowMenu(false)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    role="menuitem">
                    <Edit className="w-4 h-4 mr-3" />
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      onDuplicate(profile)
                      setShowMenu(false)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    role="menuitem">
                    <Copy className="w-4 h-4 mr-3" />
                    Duplicate
                  </button>
                  <button
                    onClick={() => {
                      onDelete(profile.id)
                      setShowMenu(false)
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                    role="menuitem">
                    <Trash2 className="w-4 h-4 mr-3" />
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Journey details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <span className="font-medium">
              {typeof profile.journey?.from === "string"
                ? profile.journey.from
                : profile.journey?.from?.name ||
                  profile.journey?.from?.code ||
                  "N/A"}
            </span>
            <span className="mx-2">→</span>
            <span className="font-medium">
              {typeof profile.journey?.to === "string"
                ? profile.journey.to
                : profile.journey?.to?.name ||
                  profile.journey?.to?.code ||
                  "N/A"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            {profile.journey?.class && (
              <Badge variant="neutral" size="sm">
                {profile.journey.class}
              </Badge>
            )}
            {profile.journey?.quota && (
              <Badge variant="neutral" size="sm">
                {profile.journey.quota}
              </Badge>
            )}
          </div>
        </div>

        {/* Passengers count */}
        <div className="flex items-center text-sm text-gray-600 mb-4">
          <Users className="w-4 h-4 mr-2" />
          <span>{profile.passengers?.length || 0} passenger(s)</span>
        </div>

        {/* Meta information */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            <span>Used {profile.usageCount || 0} times</span>
          </div>
          <div className="flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            <span>{formatRelativeTime(profile.updatedAt)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit(profile)}
            className="flex-1">
            Edit
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              /* Use profile for autofill */
            }}
            className="flex-1">
            Use Profile
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}

export { ProfileManagement }
