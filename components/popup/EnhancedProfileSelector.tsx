import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Clock,
  Filter,
  Plus,
  Search,
  Settings,
  Star,
  User
} from "lucide-react"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { useProfiles } from "../../hooks"
import type { Profile, SelectOption } from "../../types"
import { cn, formatRelativeTime } from "../../utils"
import { Badge, Button, LoadingSpinner } from "../common"

interface ProfileSelectorProps {
  selectedProfileId: string | null
  onProfileSelect: (profileId: string | null) => void
  onNewProfile: () => void
  onManageProfiles: () => void
  className?: string
}

interface ProfileOptionProps {
  profile: Profile | null
  isSelected: boolean
  isHighlighted: boolean
  onClick: () => void
  onKeyDown: (e: React.KeyboardEvent) => void
}

type SortOption = "name" | "usage" | "recent" | "default"
type FilterOption = "all" | "default" | "recent" | "frequent"

/**
 * Enhanced ProfileSelector with search, filtering, and keyboard navigation
 * Implements advanced features from popup specification
 */
export const EnhancedProfileSelector: React.FC<ProfileSelectorProps> = ({
  selectedProfileId,
  onProfileSelect,
  onNewProfile,
  onManageProfiles,
  className
}) => {
  const { profiles, loading, error, updateProfileUsage } = useProfiles()

  // State
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("recent")
  const [filterBy, setFilterBy] = useState<FilterOption>("all")
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Refs
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)

  // Get selected profile
  const selectedProfile = profiles.find((p) => p.id === selectedProfileId)

  // Filter and sort profiles
  const filteredAndSortedProfiles = useMemo(() => {
    let filtered = profiles

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (profile) =>
          profile.name.toLowerCase().includes(term) ||
          profile.journey.from.name.toLowerCase().includes(term) ||
          profile.journey.to.name.toLowerCase().includes(term) ||
          profile.journey.journeyClass.toLowerCase().includes(term)
      )
    }

    // Apply category filter
    switch (filterBy) {
      case "default":
        filtered = filtered.filter((p) => p.isDefault)
        break
      case "recent":
        filtered = filtered.filter((p) => {
          const daysSinceUsed =
            (Date.now() - new Date(p.updatedAt).getTime()) /
            (1000 * 60 * 60 * 24)
          return daysSinceUsed <= 7
        })
        break
      case "frequent":
        filtered = filtered.filter((p) => (p.usageCount || 0) >= 3)
        break
      case "all":
      default:
        // No additional filtering
        break
    }

    // Apply sorting
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "usage":
          return (b.usageCount || 0) - (a.usageCount || 0)
        case "recent":
          return (
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )
        case "default":
          if (a.isDefault && !b.isDefault) return -1
          if (!a.isDefault && b.isDefault) return 1
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    return sorted
  }, [profiles, searchTerm, sortBy, filterBy])

  // Handle profile selection with usage tracking
  const handleProfileSelect = useCallback(
    async (profile: Profile | null) => {
      if (profile) {
        // Update usage count
        await updateProfileUsage(profile.id)
        onProfileSelect(profile.id)
      } else {
        onProfileSelect(null)
      }
      setIsOpen(false)
      setHighlightedIndex(-1)
    },
    [onProfileSelect, updateProfileUsage]
  )

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          setIsOpen(true)
          setTimeout(() => searchInputRef.current?.focus(), 0)
        }
        return
      }

      switch (e.key) {
        case "Escape":
          e.preventDefault()
          setIsOpen(false)
          setHighlightedIndex(-1)
          break

        case "ArrowDown":
          e.preventDefault()
          setHighlightedIndex((prev) =>
            Math.min(prev + 1, filteredAndSortedProfiles.length - 1)
          )
          break

        case "ArrowUp":
          e.preventDefault()
          setHighlightedIndex((prev) => Math.max(prev - 1, -1))
          break

        case "Enter":
          e.preventDefault()
          if (
            highlightedIndex >= 0 &&
            highlightedIndex < filteredAndSortedProfiles.length
          ) {
            handleProfileSelect(filteredAndSortedProfiles[highlightedIndex])
          } else if (
            highlightedIndex === -1 &&
            filteredAndSortedProfiles.length > 0
          ) {
            handleProfileSelect(filteredAndSortedProfiles[0])
          }
          break

        case "Tab":
          if (
            !e.shiftKey &&
            highlightedIndex === filteredAndSortedProfiles.length - 1
          ) {
            setIsOpen(false)
          }
          break
      }
    },
    [isOpen, highlightedIndex, filteredAndSortedProfiles, handleProfileSelect]
  )

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setHighlightedIndex(-1)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Reset highlighted index when search changes
  useEffect(() => {
    setHighlightedIndex(-1)
  }, [searchTerm, sortBy, filterBy])

  // Scroll highlighted option into view
  useEffect(() => {
    if (highlightedIndex >= 0 && optionsRef.current) {
      const highlightedElement = optionsRef.current.children[
        highlightedIndex
      ] as HTMLElement
      if (highlightedElement) {
        highlightedElement.scrollIntoView({ block: "nearest" })
      }
    }
  }, [highlightedIndex])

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
        <div className="text-center text-red-600 text-sm">
          <p>Failed to load profiles</p>
          <p className="text-xs text-gray-500 mt-1">{error}</p>
        </div>
      </div>
    )
  }

  const ariaExpanded = isOpen ? "true" : "false"

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      onKeyDown={handleKeyDown}>
      {/* Main Profile Selector Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2 border border-gray-300 rounded-lg text-left",
          "bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
          "transition-colors duration-200",
          isOpen && "ring-2 ring-primary-500 border-transparent"
        )}
        aria-expanded={ariaExpanded}
        aria-haspopup="listbox"
        aria-label="Select profile">
        <div className="flex items-center min-w-0 flex-1">
          {selectedProfile ? (
            <>
              <User className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {selectedProfile.name}
                  </span>
                  {selectedProfile.isDefault && (
                    <Badge variant="success" size="sm">
                      Default
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {selectedProfile.journey.from.code} →{" "}
                  {selectedProfile.journey.to.code} •{" "}
                  {selectedProfile.passengers.length} passengers
                </div>
              </div>
            </>
          ) : (
            <>
              <User className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-sm text-gray-500">Select a profile</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 ml-2">
          {profiles.length > 0 && (
            <Badge variant="neutral" size="sm">
              {profiles.length}
            </Badge>
          )}
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-gray-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          {/* Search and Filters */}
          <div className="p-3 border-b border-gray-200 space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search profiles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                autoComplete="off"
              />
            </div>

            {/* Advanced Filters Toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900">
              <Filter className="h-3 w-3" />
              Advanced filters
              {showAdvanced ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>

            {/* Advanced Filters */}
            {showAdvanced && (
              <div className="grid grid-cols-2 gap-2">
                {/* Sort Options */}
                <div>
                  <label
                    htmlFor="profile-sort-select"
                    className="text-xs text-gray-600 mb-1 block">
                    Sort by
                  </label>
                  <select
                    id="profile-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-primary-500">
                    <option value="recent">Recent</option>
                    <option value="name">Name</option>
                    <option value="usage">Usage</option>
                    <option value="default">Default first</option>
                  </select>
                </div>

                {/* Filter Options */}
                <div>
                  <label
                    htmlFor="profile-filter-select"
                    className="text-xs text-gray-600 mb-1 block">
                    Filter
                  </label>
                  <select
                    id="profile-filter-select"
                    value={filterBy}
                    onChange={(e) =>
                      setFilterBy(e.target.value as FilterOption)
                    }
                    className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-primary-500">
                    <option value="all">All profiles</option>
                    <option value="default">Default only</option>
                    <option value="recent">Recent (7 days)</option>
                    <option value="frequent">Frequently used</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Profile Options */}
          <div
            ref={optionsRef}
            className="max-h-60 overflow-y-auto"
            role="listbox"
            aria-label="Profile options"
            aria-multiselectable="false"
            tabIndex={-1}>
            {/* No Profile Option */}
            <ProfileOption
              profile={null}
              isSelected={!selectedProfileId}
              isHighlighted={highlightedIndex === -1}
              onClick={() => handleProfileSelect(null)}
              onKeyDown={handleKeyDown}
            />

            {/* Profile List */}
            {filteredAndSortedProfiles.length > 0 ? (
              filteredAndSortedProfiles.map((profile, index) => (
                <ProfileOption
                  key={profile.id}
                  profile={profile}
                  isSelected={profile.id === selectedProfileId}
                  isHighlighted={index === highlightedIndex}
                  onClick={() => handleProfileSelect(profile)}
                  onKeyDown={handleKeyDown}
                />
              ))
            ) : (
              <div
                role="option"
                aria-selected="false"
                className="p-4 text-center text-gray-500 text-sm">
                {searchTerm
                  ? "No profiles match your search"
                  : "No profiles found"}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="p-3 border-t border-gray-200 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onNewProfile()
                setIsOpen(false)
              }}
              className="flex-1 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              New Profile
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onManageProfiles()
                setIsOpen(false)
              }}
              className="text-xs">
              <Settings className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Individual profile option component
 */
const ProfileOption: React.FC<ProfileOptionProps> = ({
  profile,
  isSelected,
  isHighlighted,
  onClick,
  onKeyDown
}) => {
  const ariaSelected = isSelected ? "true" : "false"

  return (
    <div
      role="option"
      aria-selected={ariaSelected}
      className={cn(
        "w-full px-3 py-2 text-left hover:bg-gray-50 focus:outline-none focus:bg-gray-50",
        "transition-colors duration-150 cursor-pointer",
        isSelected && "bg-primary-50 hover:bg-primary-100",
        isHighlighted && "bg-gray-100"
      )}
      onClick={onClick}
      onKeyDown={onKeyDown}>
      {profile ? (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-sm font-medium text-gray-900 truncate">
                {profile.name}
              </span>
              {profile.isDefault && (
                <Star className="h-3 w-3 text-yellow-500 flex-shrink-0" />
              )}
            </div>
            {(profile.usageCount || 0) > 0 && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="h-3 w-3" />
                {profile.usageCount}
              </div>
            )}
          </div>
          <div className="text-xs text-gray-500">
            <div className="flex items-center justify-between">
              <span className="truncate">
                {profile.journey.from.code} → {profile.journey.to.code}
              </span>
              <span>{profile.passengers.length} passengers</span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span>{profile.journey.journeyClass}</span>
              <span className="text-gray-400">
                {formatRelativeTime(profile.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">No profile selected</span>
        </div>
      )}
    </div>
  )
}

// Export the enhanced component as default
export default EnhancedProfileSelector

// Export for backward compatibility
export { EnhancedProfileSelector as ProfileSelector }
