# Options Page Design Specification

## Overview

The Options Page (`options.tsx`) serves as the comprehensive management interface for the IRCTC Autofill extension. Unlike the popup's focus on quick actions, the options page provides detailed configuration, profile management, and administrative features. It opens in a full browser tab, offering ample space for complex interfaces and detailed settings.

## Design Philosophy

### Core Principles

- **Comprehensive Management**: Complete control over all extension features
- **Organized Information**: Clear categorization and logical grouping
- **Power User Features**: Advanced settings for experienced users
- **Data Portability**: Import/export capabilities for backup and sharing

### User Journey

1. User accesses options via popup link or extension management
2. User navigates through different sections using tabs or sidebar
3. User modifies profiles, settings, or performs data operations
4. Changes are auto-saved or explicitly saved with clear feedback
5. User can export data for backup or import previous configurations

## Layout Architecture

### Overall Structure

```
┌─────────────────────────────────────────────────────────────┐
│ Header (Extension Title, Version, Navigation)              │
├─────────────────────────────────────────────────────────────┤
│ Sidebar Navigation     │ Main Content Area                  │
│ ┌─────────────────┐   │ ┌─────────────────────────────────┐ │
│ │ • Profiles      │   │ │                                 │ │
│ │ • Settings      │   │ │        Active Section           │ │
│ │ • Import/Export │   │ │        Content                  │ │
│ │ • Help & About  │   │ │                                 │ │
│ └─────────────────┘   │ │                                 │ │
│                       │ └─────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│ Footer (Status, Save Actions, Links)                       │
└─────────────────────────────────────────────────────────────┘
```

### Responsive Design

- **Desktop (>1024px)**: Sidebar + main content layout
- **Tablet (768-1024px)**: Collapsible sidebar with overlay
- **Mobile (<768px)**: Tab-based navigation at top

## Section Specifications

### 1. Header Section

```tsx
const OptionsHeader: React.FC = () => (
  <header className="bg-white border-b border-gray-200 px-6 py-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <img src="/assets/icon.png" alt="" className="w-8 h-8" />
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            IRCTC Autofill
          </h1>
          <span className="text-sm text-gray-500">Version {VERSION}</span>
        </div>
      </div>

      <nav
        className="flex items-center space-x-4"
        aria-label="Options navigation">
        <button
          onClick={() => openPopup()}
          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          aria-label="Open quick autofill popup">
          <ZapIcon className="w-4 h-4 mr-2" />
          Quick Fill
        </button>

        <button
          onClick={() => exportAllData()}
          className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          aria-label="Export all extension data">
          <DownloadIcon className="w-4 h-4 mr-2" />
          Export Data
        </button>
      </nav>
    </div>
  </header>
)
```

### 2. Sidebar Navigation

```tsx
interface NavigationItem {
  id: string
  label: string
  icon: string
  component: React.ComponentType
  badge?: number
}

const navigationItems: NavigationItem[] = [
  {
    id: "profiles",
    label: "Profile Management",
    icon: "user-group",
    component: ProfileManagement,
    badge: profileCount
  },
  {
    id: "settings",
    label: "Global Settings",
    icon: "cog",
    component: GlobalSettings
  },
  {
    id: "data",
    label: "Import & Export",
    icon: "database",
    component: DataManagement
  },
  {
    id: "help",
    label: "Help & About",
    icon: "question-circle",
    component: HelpSection
  }
]

const Sidebar: React.FC<{
  activeSection: string
  onSectionChange: (id: string) => void
}> = ({ activeSection, onSectionChange }) => (
  <aside
    className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen"
    role="navigation"
    aria-label="Options sections">
    <nav className="p-4 space-y-1">
      {navigationItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onSectionChange(item.id)}
          className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
            activeSection === item.id
              ? "bg-primary-100 text-primary-700 border-r-2 border-primary-500"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          }`}
          aria-current={activeSection === item.id ? "page" : undefined}>
          <Icon name={item.icon} className="w-4 h-4 mr-3 flex-shrink-0" />
          <span className="flex-1 text-left">{item.label}</span>
          {item.badge && (
            <span
              className="inline-flex items-center justify-center px-2 py-0.5 ml-2 text-xs font-medium bg-gray-200 text-gray-800 rounded-full"
              aria-label={`${item.badge} items`}>
              {item.badge}
            </span>
          )}
        </button>
      ))}
    </nav>
  </aside>
)
```

## Section 1: Profile Management

### Overview

Comprehensive interface for creating, editing, organizing, and managing saved profiles.

### Profile List Component

```tsx
interface ProfileListProps {
  profiles: Profile[]
  selectedProfiles: Set<string>
  onProfileSelect: (id: string) => void
  onProfileEdit: (profile: Profile) => void
  onProfileDelete: (id: string) => void
  onProfileDuplicate: (profile: Profile) => void
}

const ProfileList: React.FC<ProfileListProps> = ({
  profiles,
  selectedProfiles,
  onProfileSelect,
  onProfileEdit,
  onProfileDelete,
  onProfileDuplicate
}) => {
  const [sortBy, setSortBy] = useState<"name" | "date" | "usage">("date")
  const [searchTerm, setSearchTerm] = useState("")

  const filteredProfiles = useMemo(() => {
    return profiles
      .filter(
        (profile) =>
          profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.journeyDetails.fromStation
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          profile.journeyDetails.toStation
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      )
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

  return (
    <div className="profile-list-container">
      {/* Search and Filter Controls */}
      <div className="list-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search profiles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            aria-label="Search profiles"
          />
          <Icon name="search" className="search-icon" />
        </div>

        <div className="sort-container">
          <label htmlFor="sort-select" className="sort-label">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="sort-select">
            <option value="date">Last Modified</option>
            <option value="name">Name</option>
            <option value="usage">Most Used</option>
          </select>
        </div>

        <button
          onClick={() => onProfileEdit(createNewProfile())}
          className="btn btn-primary">
          <Icon name="plus" /> Create New Profile
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedProfiles.size > 0 && (
        <div
          className="bulk-actions"
          role="toolbar"
          aria-label="Bulk profile actions">
          <span className="selection-count">
            {selectedProfiles.size} profile(s) selected
          </span>
          <button
            onClick={() => handleBulkDelete(selectedProfiles)}
            className="btn btn-danger">
            Delete Selected
          </button>
          <button
            onClick={() => handleBulkExport(selectedProfiles)}
            className="btn btn-secondary">
            Export Selected
          </button>
        </div>
      )}

      {/* Profile Cards */}
      <div className="profile-grid" role="grid" aria-label="Profile list">
        {filteredProfiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isSelected={selectedProfiles.has(profile.id)}
            onSelect={onProfileSelect}
            onEdit={onProfileEdit}
            onDelete={onProfileDelete}
            onDuplicate={onProfileDuplicate}
          />
        ))}
      </div>

      {filteredProfiles.length === 0 && (
        <div className="empty-state">
          <Icon name="folder-open" className="empty-icon" />
          <h3 className="empty-title">No profiles found</h3>
          <p className="empty-description">
            {searchTerm
              ? "Try adjusting your search terms."
              : "Create your first profile to get started."}
          </p>
          {!searchTerm && (
            <button
              onClick={() => onProfileEdit(createNewProfile())}
              className="btn btn-primary">
              Create First Profile
            </button>
          )}
        </div>
      )}
    </div>
  )
}
```

### Profile Card Component

```tsx
const ProfileCard: React.FC<{
  profile: Profile
  isSelected: boolean
  onSelect: (id: string) => void
  onEdit: (profile: Profile) => void
  onDelete: (id: string) => void
  onDuplicate: (profile: Profile) => void
}> = ({ profile, isSelected, onSelect, onEdit, onDelete, onDuplicate }) => (
  <div
    className={`profile-card ${isSelected ? "selected" : ""}`}
    role="gridcell"
    tabIndex={0}
    onKeyDown={(e) => handleCardKeydown(e, profile)}>
    <div className="card-header">
      <label className="card-checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(profile.id)}
          aria-label={`Select ${profile.name}`}
        />
        <span className="checkmark"></span>
      </label>

      <h3 className="profile-name" title={profile.name}>
        {profile.name}
      </h3>

      <div className="card-menu">
        <button
          className="menu-trigger"
          onClick={(e) => toggleCardMenu(e, profile.id)}
          aria-label={`Profile actions for ${profile.name}`}
          aria-expanded="false">
          <Icon name="ellipsis-vertical" />
        </button>

        <div className="menu-dropdown" role="menu">
          <button
            className="menu-item"
            onClick={() => onEdit(profile)}
            role="menuitem">
            <Icon name="edit" /> Edit
          </button>
          <button
            className="menu-item"
            onClick={() => onDuplicate(profile)}
            role="menuitem">
            <Icon name="copy" /> Duplicate
          </button>
          <button
            className="menu-item danger"
            onClick={() => onDelete(profile.id)}
            role="menuitem">
            <Icon name="trash" /> Delete
          </button>
        </div>
      </div>
    </div>

    <div className="card-content">
      <div className="journey-summary">
        <div className="route">
          <span className="station from">
            {profile.journeyDetails.fromStation}
          </span>
          <Icon name="arrow-right" className="route-arrow" />
          <span className="station to">{profile.journeyDetails.toStation}</span>
        </div>
        <div className="journey-details">
          <span className="class">{profile.journeyDetails.trainClass}</span>
          <span className="separator">•</span>
          <span className="quota">{profile.journeyDetails.quota}</span>
        </div>
      </div>

      <div className="passenger-summary">
        <Icon name="users" className="passenger-icon" />
        <span className="passenger-count">
          {profile.passengers.length} passenger
          {profile.passengers.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="profile-meta">
        <div className="usage-stats">
          <Icon name="clock" className="meta-icon" />
          <span className="usage-text">
            Used {profile.usageCount || 0} times
          </span>
        </div>
        <div className="last-modified">
          <span className="modified-text">
            Modified {formatRelativeTime(profile.updatedAt)}
          </span>
        </div>
      </div>
    </div>

    <div className="card-actions">
      <button
        onClick={() => onEdit(profile)}
        className="btn btn-sm btn-secondary">
        Edit
      </button>
      <button
        onClick={() => useProfile(profile)}
        className="btn btn-sm btn-primary">
        Use Profile
      </button>
    </div>
  </div>
)
```

### Profile Editor Modal

```tsx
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
    profile || createNewProfile()
  )
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({})
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    const validation = validateProfile(formData)
    if (!validation.isValid) {
      setValidationErrors(validation.errors)
      return
    }

    setIsSaving(true)
    try {
      await onSave(formData)
      onClose()
    } catch (error) {
      console.error("Failed to save profile:", error)
    } finally {
      setIsSaving(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content profile-editor"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="editor-title"
        aria-modal="true">
        <div className="modal-header">
          <h2 id="editor-title" className="modal-title">
            {profile ? "Edit Profile" : "Create New Profile"}
          </h2>
          <button
            onClick={onClose}
            className="modal-close"
            aria-label="Close editor">
            <Icon name="x" />
          </button>
        </div>

        <div className="modal-body">
          <form className="profile-form">
            {/* Profile Name */}
            <div className="form-section">
              <h3 className="section-title">Profile Information</h3>
              <div className="form-field">
                <label htmlFor="profile-name" className="field-label">
                  Profile Name *
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={`form-input ${validationErrors.name ? "error" : ""}`}
                  placeholder="e.g., Family Trip to Kerala"
                  maxLength={50}
                />
                {validationErrors.name && (
                  <span className="field-error">{validationErrors.name}</span>
                )}
              </div>
            </div>

            {/* Journey Details */}
            <div className="form-section">
              <h3 className="section-title">Journey Details</h3>
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="from-station" className="field-label">
                    From Station *
                  </label>
                  <input
                    id="from-station"
                    type="text"
                    value={formData.journeyDetails.fromStation}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journeyDetails: {
                          ...formData.journeyDetails,
                          fromStation: e.target.value.toUpperCase()
                        }
                      })
                    }
                    className="form-input"
                    placeholder="NDLS"
                    maxLength={5}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="to-station" className="field-label">
                    To Station *
                  </label>
                  <input
                    id="to-station"
                    type="text"
                    value={formData.journeyDetails.toStation}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journeyDetails: {
                          ...formData.journeyDetails,
                          toStation: e.target.value.toUpperCase()
                        }
                      })
                    }
                    className="form-input"
                    placeholder="BSB"
                    maxLength={5}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="train-class" className="field-label">
                    Class *
                  </label>
                  <select
                    id="train-class"
                    value={formData.journeyDetails.trainClass}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journeyDetails: {
                          ...formData.journeyDetails,
                          trainClass: e.target.value as TrainClass
                        }
                      })
                    }
                    className="form-select">
                    <option value="">Select Class</option>
                    <option value="SL">Sleeper (SL)</option>
                    <option value="3A">AC 3 Tier (3A)</option>
                    <option value="2A">AC 2 Tier (2A)</option>
                    <option value="1A">AC First Class (1A)</option>
                    <option value="CC">Chair Car (CC)</option>
                    <option value="EC">Executive Chair Car (EC)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="quota" className="field-label">
                    Quota *
                  </label>
                  <select
                    id="quota"
                    value={formData.journeyDetails.quota}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        journeyDetails: {
                          ...formData.journeyDetails,
                          quota: e.target.value as Quota
                        }
                      })
                    }
                    className="form-select">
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
            <div className="form-section">
              <div className="section-header">
                <h3 className="section-title">Passengers</h3>
                <button
                  type="button"
                  onClick={() => addPassenger(formData, setFormData)}
                  className="btn btn-sm btn-secondary"
                  disabled={formData.passengers.length >= 6}>
                  <Icon name="plus" /> Add Passenger
                </button>
              </div>

              {formData.passengers.map((passenger, index) => (
                <div key={passenger.id} className="passenger-editor">
                  <div className="passenger-header">
                    <h4 className="passenger-title">Passenger {index + 1}</h4>
                    {formData.passengers.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          removePassenger(formData, setFormData, passenger.id)
                        }
                        className="btn btn-sm btn-danger">
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="passenger-fields">
                    <div className="form-row">
                      <div className="form-field">
                        <label
                          htmlFor={`name-${passenger.id}`}
                          className="field-label">
                          Full Name *
                        </label>
                        <input
                          id={`name-${passenger.id}`}
                          type="text"
                          value={passenger.fullName}
                          onChange={(e) =>
                            updatePassenger(
                              formData,
                              setFormData,
                              passenger.id,
                              { fullName: e.target.value }
                            )
                          }
                          className="form-input"
                          placeholder="As per ID proof"
                        />
                      </div>

                      <div className="form-field form-field-sm">
                        <label
                          htmlFor={`age-${passenger.id}`}
                          className="field-label">
                          Age *
                        </label>
                        <input
                          id={`age-${passenger.id}`}
                          type="number"
                          value={passenger.age || ""}
                          onChange={(e) =>
                            updatePassenger(
                              formData,
                              setFormData,
                              passenger.id,
                              { age: parseInt(e.target.value) }
                            )
                          }
                          className="form-input"
                          min="1"
                          max="120"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-field">
                        <label
                          htmlFor={`gender-${passenger.id}`}
                          className="field-label">
                          Gender *
                        </label>
                        <select
                          id={`gender-${passenger.id}`}
                          value={passenger.gender}
                          onChange={(e) =>
                            updatePassenger(
                              formData,
                              setFormData,
                              passenger.id,
                              { gender: e.target.value as Gender }
                            )
                          }
                          className="form-select">
                          <option value="">Select Gender</option>
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="TRANSGENDER">Transgender</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label
                          htmlFor={`berth-${passenger.id}`}
                          className="field-label">
                          Berth Preference
                        </label>
                        <select
                          id={`berth-${passenger.id}`}
                          value={passenger.berthPreference || ""}
                          onChange={(e) =>
                            updatePassenger(
                              formData,
                              setFormData,
                              passenger.id,
                              {
                                berthPreference: e.target
                                  .value as BerthPreference
                              }
                            )
                          }
                          className="form-select">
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
                </div>
              ))}
            </div>
          </form>
        </div>

        <div className="modal-footer">
          <button
            onClick={onClose}
            className="btn btn-secondary"
            disabled={isSaving}>
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="btn btn-primary"
            disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  )
}
```

## Section 2: Global Settings

### Settings Interface

```tsx
interface GlobalSettingsState {
  autofill: {
    autoClickFindTrains: boolean
    autoProceedToPassengerDetails: boolean
    fillDelay: number
    respectFormValidation: boolean
  }
  ui: {
    showNotifications: boolean
    confirmBeforeAutofill: boolean
    rememberLastUsedProfile: boolean
    darkMode: boolean
  }
  advanced: {
    debugMode: boolean
    customSelectors: Record<string, string>
    maxRetries: number
    timeoutDuration: number
  }
}

const GlobalSettings: React.FC = () => {
  const [settings, setSettings] = useSettings()
  const [hasChanges, setHasChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const updateSetting = (path: string, value: any) => {
    const newSettings = { ...settings }
    setNestedValue(newSettings, path, value)
    setSettings(newSettings)
    setHasChanges(true)
  }

  const saveSettings = async () => {
    setIsSaving(true)
    try {
      await Storage.set("globalSettings", settings)
      setHasChanges(false)
    } catch (error) {
      console.error("Failed to save settings:", error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2 className="settings-title">Global Settings</h2>
        <p className="settings-description">
          Configure how the extension behaves across all profiles and usage
          scenarios.
        </p>
      </div>

      {/* Autofill Behavior */}
      <div className="settings-section">
        <h3 className="section-title">Autofill Behavior</h3>
        <div className="setting-group">
          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="auto-find-trains" className="setting-label">
                Automatically click "Find Trains"
              </label>
              <p className="setting-description">
                After filling journey details, automatically click the "Find
                Trains" button.
              </p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input
                  id="auto-find-trains"
                  type="checkbox"
                  checked={settings.autofill.autoClickFindTrains}
                  onChange={(e) =>
                    updateSetting(
                      "autofill.autoClickFindTrains",
                      e.target.checked
                    )
                  }
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="auto-proceed" className="setting-label">
                Auto-proceed to passenger details
              </label>
              <p className="setting-description">
                Automatically navigate to passenger details when trains are
                found.
              </p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input
                  id="auto-proceed"
                  type="checkbox"
                  checked={settings.autofill.autoProceedToPassengerDetails}
                  onChange={(e) =>
                    updateSetting(
                      "autofill.autoProceedToPassengerDetails",
                      e.target.checked
                    )
                  }
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="fill-delay" className="setting-label">
                Fill delay (milliseconds)
              </label>
              <p className="setting-description">
                Delay between filling each form field to avoid overwhelming the
                page.
              </p>
            </div>
            <div className="setting-control">
              <input
                id="fill-delay"
                type="range"
                min="0"
                max="2000"
                step="100"
                value={settings.autofill.fillDelay}
                onChange={(e) =>
                  updateSetting("autofill.fillDelay", parseInt(e.target.value))
                }
                className="range-slider"
              />
              <span className="range-value">
                {settings.autofill.fillDelay}ms
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* User Interface */}
      <div className="settings-section">
        <h3 className="section-title">User Interface</h3>
        <div className="setting-group">
          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="show-notifications" className="setting-label">
                Show notifications
              </label>
              <p className="setting-description">
                Display success and error notifications during autofill
                operations.
              </p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input
                  id="show-notifications"
                  type="checkbox"
                  checked={settings.ui.showNotifications}
                  onChange={(e) =>
                    updateSetting("ui.showNotifications", e.target.checked)
                  }
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="confirm-autofill" className="setting-label">
                Confirm before autofill
              </label>
              <p className="setting-description">
                Show confirmation dialog before performing autofill operation.
              </p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input
                  id="confirm-autofill"
                  type="checkbox"
                  checked={settings.ui.confirmBeforeAutofill}
                  onChange={(e) =>
                    updateSetting("ui.confirmBeforeAutofill", e.target.checked)
                  }
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="remember-profile" className="setting-label">
                Remember last used profile
              </label>
              <p className="setting-description">
                Automatically select the most recently used profile in the
                popup.
              </p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input
                  id="remember-profile"
                  type="checkbox"
                  checked={settings.ui.rememberLastUsedProfile}
                  onChange={(e) =>
                    updateSetting(
                      "ui.rememberLastUsedProfile",
                      e.target.checked
                    )
                  }
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="settings-section">
        <h3 className="section-title">Advanced Settings</h3>
        <div className="setting-group">
          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="debug-mode" className="setting-label">
                Debug mode
              </label>
              <p className="setting-description">
                Enable detailed logging for troubleshooting purposes.
              </p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input
                  id="debug-mode"
                  type="checkbox"
                  checked={settings.advanced.debugMode}
                  onChange={(e) =>
                    updateSetting("advanced.debugMode", e.target.checked)
                  }
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-content">
              <label htmlFor="max-retries" className="setting-label">
                Maximum retries
              </label>
              <p className="setting-description">
                Number of times to retry autofill if it fails initially.
              </p>
            </div>
            <div className="setting-control">
              <input
                id="max-retries"
                type="number"
                min="0"
                max="10"
                value={settings.advanced.maxRetries}
                onChange={(e) =>
                  updateSetting("advanced.maxRetries", parseInt(e.target.value))
                }
                className="number-input"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="settings-actions">
        <button onClick={() => resetToDefaults()} className="btn btn-secondary">
          Reset to Defaults
        </button>

        <div className="save-actions">
          {hasChanges && (
            <span className="changes-indicator">
              <Icon name="alert-circle" /> Unsaved changes
            </span>
          )}

          <button
            onClick={saveSettings}
            disabled={!hasChanges || isSaving}
            className="btn btn-primary">
            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>
    </div>
  )
}
```

## Section 3: Data Import & Export

### Data Management Interface

```tsx
interface DataManagementProps {}

const DataManagement: React.FC<DataManagementProps> = () => {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)

  const exportAllData = async () => {
    setIsExporting(true)
    try {
      const [profiles, settings] = await Promise.all([
        Storage.get("profiles"),
        Storage.get("globalSettings")
      ])

      const exportData = {
        version: "1.0",
        exportDate: new Date().toISOString(),
        profiles: profiles || [],
        settings: settings || {},
        metadata: {
          extensionVersion: chrome.runtime.getManifest().version,
          profileCount: (profiles || []).length
        }
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json"
      })

      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `irctc-autofill-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  const importData = async (file: File) => {
    setIsImporting(true)
    try {
      const text = await file.text()
      const data = JSON.parse(text)

      const validation = validateImportData(data)
      if (!validation.isValid) {
        setImportResult({
          success: false,
          error: validation.error,
          warnings: validation.warnings
        })
        return
      }

      // Import profiles
      if (data.profiles && data.profiles.length > 0) {
        const existingProfiles = (await Storage.get("profiles")) || []
        const mergedProfiles = mergeProfiles(existingProfiles, data.profiles)
        await Storage.set("profiles", mergedProfiles)
      }

      // Import settings
      if (data.settings) {
        const existingSettings = (await Storage.get("globalSettings")) || {}
        const mergedSettings = { ...existingSettings, ...data.settings }
        await Storage.set("globalSettings", mergedSettings)
      }

      setImportResult({
        success: true,
        profilesImported: data.profiles?.length || 0,
        settingsImported: !!data.settings
      })
    } catch (error) {
      setImportResult({
        success: false,
        error: "Invalid file format or corrupted data"
      })
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="data-management-container">
      <div className="data-header">
        <h2 className="data-title">Data Import & Export</h2>
        <p className="data-description">
          Backup your profiles and settings, or restore from a previous backup.
        </p>
      </div>

      {/* Export Section */}
      <div className="data-section">
        <div className="section-header">
          <h3 className="section-title">Export Data</h3>
          <Icon name="download" className="section-icon" />
        </div>

        <div className="export-content">
          <p className="section-description">
            Download all your profiles and settings as a JSON file. This creates
            a complete backup that you can use to restore your data later or
            transfer to another device.
          </p>

          <div className="export-preview">
            <h4 className="preview-title">What will be exported:</h4>
            <ul className="export-list">
              <li className="export-item">
                <Icon name="user-group" />
                <span>All saved profiles ({profileCount})</span>
              </li>
              <li className="export-item">
                <Icon name="cog" />
                <span>Global settings and preferences</span>
              </li>
              <li className="export-item">
                <Icon name="info" />
                <span>Extension metadata and version info</span>
              </li>
            </ul>
          </div>

          <button
            onClick={exportAllData}
            disabled={isExporting}
            className="btn btn-primary export-btn">
            {isExporting ? (
              <>
                <Icon name="spinner" className="spinning" />
                Preparing Export...
              </>
            ) : (
              <>
                <Icon name="download" />
                Export All Data
              </>
            )}
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className="data-section">
        <div className="section-header">
          <h3 className="section-title">Import Data</h3>
          <Icon name="upload" className="section-icon" />
        </div>

        <div className="import-content">
          <p className="section-description">
            Restore profiles and settings from a previously exported JSON file.
            Existing data will be merged with imported data.
          </p>

          <div className="import-dropzone">
            <FileDropzone
              onFileSelect={importData}
              accept=".json"
              disabled={isImporting}
              className="data-dropzone">
              <div className="dropzone-content">
                <Icon name="upload-cloud" className="dropzone-icon" />
                <p className="dropzone-text">
                  Drop your backup file here or click to browse
                </p>
                <p className="dropzone-hint">
                  Accepts JSON files exported from this extension
                </p>
              </div>
            </FileDropzone>
          </div>

          {importResult && (
            <div
              className={`import-result ${importResult.success ? "success" : "error"}`}>
              {importResult.success ? (
                <div className="result-success">
                  <Icon name="check-circle" className="result-icon" />
                  <div className="result-content">
                    <h4 className="result-title">Import Successful!</h4>
                    <ul className="result-details">
                      {importResult.profilesImported > 0 && (
                        <li>
                          {importResult.profilesImported} profiles imported
                        </li>
                      )}
                      {importResult.settingsImported && (
                        <li>Settings updated</li>
                      )}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="result-error">
                  <Icon name="alert-triangle" className="result-icon" />
                  <div className="result-content">
                    <h4 className="result-title">Import Failed</h4>
                    <p className="result-message">{importResult.error}</p>
                    {importResult.warnings &&
                      importResult.warnings.length > 0 && (
                        <ul className="result-warnings">
                          {importResult.warnings.map((warning, index) => (
                            <li key={index}>{warning}</li>
                          ))}
                        </ul>
                      )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Advanced Data Operations */}
      <div className="data-section">
        <div className="section-header">
          <h3 className="section-title">Advanced Operations</h3>
          <Icon name="settings" className="section-icon" />
        </div>

        <div className="advanced-content">
          <div className="operation-grid">
            <div className="operation-card">
              <h4 className="operation-title">Clear All Data</h4>
              <p className="operation-description">
                Remove all profiles and reset settings to defaults. This action
                cannot be undone.
              </p>
              <button
                onClick={() => openClearDataModal()}
                className="btn btn-danger">
                Clear All Data
              </button>
            </div>

            <div className="operation-card">
              <h4 className="operation-title">Export Profiles Only</h4>
              <p className="operation-description">
                Export only your saved profiles without settings or metadata.
              </p>
              <button
                onClick={() => exportProfilesOnly()}
                className="btn btn-secondary">
                Export Profiles
              </button>
            </div>

            <div className="operation-card">
              <h4 className="operation-title">Sync Status</h4>
              <p className="operation-description">
                View information about your local data storage and usage.
              </p>
              <button
                onClick={() => showSyncStatus()}
                className="btn btn-secondary">
                View Status
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

## Section 4: Help & About

### Help Section Interface

```tsx
const HelpSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"guide" | "faq" | "about">("guide")

  return (
    <div className="help-container">
      <div className="help-header">
        <h2 className="help-title">Help & About</h2>
        <nav className="help-tabs" role="tablist">
          <button
            className={`tab-button ${activeTab === "guide" ? "active" : ""}`}
            onClick={() => setActiveTab("guide")}
            role="tab"
            aria-selected={activeTab === "guide"}>
            User Guide
          </button>
          <button
            className={`tab-button ${activeTab === "faq" ? "active" : ""}`}
            onClick={() => setActiveTab("faq")}
            role="tab"
            aria-selected={activeTab === "faq"}>
            FAQ
          </button>
          <button
            className={`tab-button ${activeTab === "about" ? "active" : ""}`}
            onClick={() => setActiveTab("about")}
            role="tab"
            aria-selected={activeTab === "about"}>
            About
          </button>
        </nav>
      </div>

      <div className="help-content">
        {activeTab === "guide" && <UserGuide />}
        {activeTab === "faq" && <FAQ />}
        {activeTab === "about" && <AboutSection />}
      </div>
    </div>
  )
}

const UserGuide: React.FC = () => (
  <div className="user-guide">
    <h3 className="guide-title">Getting Started with IRCTC Autofill</h3>

    <div className="guide-section">
      <h4 className="guide-section-title">Quick Start</h4>
      <ol className="guide-steps">
        <li className="guide-step">
          <strong>Create a Profile:</strong> Click the extension icon and fill
          in your travel details and passenger information.
        </li>
        <li className="guide-step">
          <strong>Save the Profile:</strong> Give your profile a memorable name
          and click "Save Profile".
        </li>
        <li className="guide-step">
          <strong>Use on IRCTC:</strong> Visit the IRCTC booking page, click the
          extension icon, select your profile, and click "Autofill Now".
        </li>
      </ol>
    </div>

    <div className="guide-section">
      <h4 className="guide-section-title">Managing Profiles</h4>
      <ul className="guide-list">
        <li>Access the Options page for advanced profile management</li>
        <li>Edit existing profiles by clicking the edit button</li>
        <li>Duplicate profiles to create similar bookings quickly</li>
        <li>Delete unused profiles to keep your list organized</li>
      </ul>
    </div>

    <div className="guide-section">
      <h4 className="guide-section-title">Tips for Best Results</h4>
      <div className="tips-grid">
        <div className="tip-card">
          <Icon name="lightbulb" className="tip-icon" />
          <h5 className="tip-title">Use Correct Station Codes</h5>
          <p className="tip-description">
            Always use official IRCTC station codes (e.g., NDLS for New Delhi,
            BSB for Varanasi) for accurate autofill.
          </p>
        </div>

        <div className="tip-card">
          <Icon name="users" className="tip-icon" />
          <h5 className="tip-title">Verify Passenger Details</h5>
          <p className="tip-description">
            Double-check passenger names and ages match your ID proofs before
            completing the booking.
          </p>
        </div>

        <div className="tip-card">
          <Icon name="shield" className="tip-icon" />
          <h5 className="tip-title">Review Before Booking</h5>
          <p className="tip-description">
            Always review the filled information before proceeding with payment
            on IRCTC.
          </p>
        </div>
      </div>
    </div>
  </div>
)

const FAQ: React.FC = () => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set())

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems)
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id)
    } else {
      newOpenItems.add(id)
    }
    setOpenItems(newOpenItems)
  }

  const faqItems = [
    {
      id: "safety",
      question: "Is it safe to use this extension?",
      answer:
        "Yes, this extension only stores data locally on your device and does not transmit any information to external servers. All your profile data remains private and secure."
    },
    {
      id: "terms",
      question: "Does using this extension violate IRCTC terms?",
      answer:
        "This extension simply fills form fields with your saved data. However, we recommend reviewing IRCTC's terms of service and using the extension responsibly."
    },
    {
      id: "data-loss",
      question: "What if I lose my saved profiles?",
      answer:
        "Use the Export feature in the Options page to create regular backups of your profiles. You can then import them if needed."
    },
    {
      id: "multiple-devices",
      question: "Can I use my profiles on multiple devices?",
      answer:
        "Currently, profiles are stored locally. Use the Export/Import feature to transfer profiles between devices."
    },
    {
      id: "not-working",
      question: "What if autofill stops working?",
      answer:
        "IRCTC occasionally updates their website. If autofill stops working, check for extension updates or adjust the fill delay in settings."
    }
  ]

  return (
    <div className="faq-section">
      <h3 className="faq-title">Frequently Asked Questions</h3>

      <div className="faq-list" role="list">
        {faqItems.map((item) => (
          <div key={item.id} className="faq-item" role="listitem">
            <button
              className="faq-question"
              onClick={() => toggleItem(item.id)}
              aria-expanded={openItems.has(item.id)}
              aria-controls={`faq-answer-${item.id}`}>
              <span className="question-text">{item.question}</span>
              <Icon
                name={openItems.has(item.id) ? "chevron-up" : "chevron-down"}
                className="question-icon"
              />
            </button>

            {openItems.has(item.id) && (
              <div
                id={`faq-answer-${item.id}`}
                className="faq-answer"
                role="region"
                aria-labelledby={`faq-question-${item.id}`}>
                <p className="answer-text">{item.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const AboutSection: React.FC = () => {
  const manifest = chrome.runtime.getManifest()

  return (
    <div className="about-section">
      <div className="about-header">
        <img src="/assets/icon.png" alt="" className="about-icon" />
        <div className="about-info">
          <h3 className="about-title">IRCTC Autofill Extension</h3>
          <p className="about-version">Version {manifest.version}</p>
        </div>
      </div>

      <div className="about-content">
        <div className="about-description">
          <p>
            IRCTC Autofill is a browser extension designed to simplify the train
            booking process by automatically filling your travel and passenger
            details on the IRCTC website.
          </p>
          <p>
            Save multiple profiles for different travel scenarios and autofill
            forms with just one click. Your data is stored securely on your
            device and never transmitted to external servers.
          </p>
        </div>

        <div className="about-details">
          <div className="detail-grid">
            <div className="detail-item">
              <Icon name="calendar" className="detail-icon" />
              <div className="detail-content">
                <h4 className="detail-title">Last Updated</h4>
                <p className="detail-value">
                  {formatDate(manifest.version_name || new Date())}
                </p>
              </div>
            </div>

            <div className="detail-item">
              <Icon name="code" className="detail-icon" />
              <div className="detail-content">
                <h4 className="detail-title">Built With</h4>
                <p className="detail-value">
                  Plasmo Framework, React, TypeScript
                </p>
              </div>
            </div>

            <div className="detail-item">
              <Icon name="shield-check" className="detail-icon" />
              <div className="detail-content">
                <h4 className="detail-title">Privacy</h4>
                <p className="detail-value">
                  All data stored locally on your device
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="about-actions">
          <div className="action-grid">
            <a
              href="https://github.com/your-repo/irctc-autofill"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary">
              <Icon name="github" /> View Source Code
            </a>

            <a href="mailto:support@example.com" className="btn btn-secondary">
              <Icon name="mail" /> Report Issue
            </a>

            <button
              onClick={() =>
                window.open(chrome.runtime.getURL("privacy-policy.html"))
              }
              className="btn btn-secondary">
              <Icon name="file-text" /> Privacy Policy
            </button>
          </div>
        </div>

        <div className="about-disclaimer">
          <div className="disclaimer-box">
            <Icon name="alert-triangle" className="disclaimer-icon" />
            <div className="disclaimer-content">
              <h4 className="disclaimer-title">Important Disclaimer</h4>
              <p className="disclaimer-text">
                This extension is not affiliated with or endorsed by IRCTC or
                Indian Railways. Please ensure that your use of this extension
                complies with IRCTC's terms of service. Always verify all
                details before completing your booking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

## Performance & Optimization

### Lazy Loading Implementation

```tsx
// Lazy load heavy components
const ProfileEditor = lazy(() => import("./components/ProfileEditor"))
const DataManagement = lazy(() => import("./sections/DataManagement"))

// Use Suspense for loading states
const OptionsPage: React.FC = () => (
  <div className="options-page">
    <Suspense fallback={<LoadingSpinner />}>
      <Router>
        <Routes>
          <Route path="/profiles" element={<ProfileManagement />} />
          <Route path="/settings" element={<GlobalSettings />} />
          <Route path="/data" element={<DataManagement />} />
          <Route path="/help" element={<HelpSection />} />
        </Routes>
      </Router>
    </Suspense>
  </div>
)
```

### Memory Management

```tsx
// Cleanup event listeners and timers
const useCleanup = () => {
  useEffect(() => {
    return () => {
      // Cleanup function
      clearAllTimers()
      removeEventListeners()
    }
  }, [])
}

// Debounced search for large profile lists
const useDebouncedSearch = (searchTerm: string, delay: number) => {
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm), delay)
    return () => clearTimeout(timer)
  }, [searchTerm, delay])

  return debouncedTerm
}
```

## Accessibility Implementation

### Keyboard Navigation

```tsx
// Tab trap for modals
const useTrapFocus = (isOpen: boolean) => {
  useEffect(() => {
    if (!isOpen) return

    const modal = document.querySelector(".modal-content")
    const focusableElements = modal?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )

    if (!focusableElements?.length) return

    const firstElement = focusableElements[0] as HTMLElement
    const lastElement = focusableElements[
      focusableElements.length - 1
    ] as HTMLElement

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus()
            e.preventDefault()
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus()
            e.preventDefault()
          }
        }
      }
    }

    document.addEventListener("keydown", handleTabKey)
    firstElement.focus()

    return () => document.removeEventListener("keydown", handleTabKey)
  }, [isOpen])
}
```

### Screen Reader Support

```tsx
// Announce status changes
const useStatusAnnouncement = () => {
  const announce = useCallback(
    (message: string, priority: "polite" | "assertive" = "polite") => {
      const announcement = document.createElement("div")
      announcement.setAttribute("aria-live", priority)
      announcement.setAttribute("aria-atomic", "true")
      announcement.className = "sr-only"
      announcement.textContent = message

      document.body.appendChild(announcement)

      setTimeout(() => {
        document.body.removeChild(announcement)
      }, 1000)
    },
    []
  )

  return announce
}
```

---

**Document Version**: 1.0  
**Last Updated**: October 1, 2025  
**Author**: UI/UX Team  
**Review Status**: Ready for Implementation
