# Popup Page Design Specification

## Overview

The popup page (`popup.tsx`) serves as the primary interface for the IRCTC Autofill extension. It provides quick access to autofill functionality when users click the extension icon in their browser toolbar. The design emphasizes **speed, efficiency, and ease of use** for users actively booking train tickets.

## Design Philosophy

### Core Principles

- **Speed First**: Minimize clicks and cognitive load
- **Context Awareness**: Show relevant information based on current state
- **Error Prevention**: Clear validation and helpful feedback
- **Accessibility**: Keyboard navigation and screen reader support

### User Journey

1. User clicks extension icon while on IRCTC booking page
2. Popup opens with previously used or default profile
3. User selects/modifies profile data as needed
4. User clicks "Autofill Now" to populate the IRCTC form
5. Popup provides immediate feedback and closes

## Layout Specifications

### Dimensions

- **Width**: 320px (fixed)
- **Height**: 480px (maximum, scrollable if needed)
- **Padding**: 16px all around
- **Component Spacing**: 12px between sections

### Visual Hierarchy

```
┌─────────────────────────────┐
│ Header (Profile Selector)   │
├─────────────────────────────┤
│ Profile Name Input          │
├─────────────────────────────┤
│ Journey Details Section     │
├─────────────────────────────┤
│ Passenger Details Section   │
├─────────────────────────────┤
│ Action Buttons              │
└─────────────────────────────┘
```

## Component Specifications

### 1. Header Section

#### Profile Management Dropdown

```typescript
interface ProfileSelectorProps {
  profiles: Profile[]
  selectedProfile: Profile | null
  onProfileSelect: (profile: Profile) => void
  onCreateNew: () => void
}
```

**Visual Design:**

- Full-width dropdown with custom styling
- Profile names displayed with creation date
- "Create New Profile" option at the top
- Icons to indicate profile type or recent usage

**Functionality:**

- Loads all saved profiles from storage
- Instant profile switching with form population
- Visual indication of currently selected profile
- Search/filter capability for users with many profiles

**Implementation Details:**

```tsx
<div className="w-full space-y-2">
  <label
    htmlFor="profile-select"
    className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
    Select Profile
  </label>
  <select
    id="profile-select"
    value={selectedProfile?.id || ""}
    onChange={handleProfileChange}
    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm">
    <option value="">Create New Profile</option>
    {profiles.map((profile) => (
      <option key={profile.id} value={profile.id}>
        {profile.name} ({formatDate(profile.updatedAt)})
      </option>
    ))}
  </select>
</div>
```

### 2. Profile Name Input

**Purpose**: Allow users to name their current profile configuration for easy identification and future use.

**Visual Design:**

- Clean text input with floating label
- Character count indicator (max 50 characters)
- Auto-suggestion based on journey details

**Validation Rules:**

- Required when saving a new profile
- Must be unique among existing profiles
- Special characters allowed except <>\"
- Automatic trimming of whitespace

**Implementation:**

```tsx
<div className="space-y-2">
  <label
    htmlFor="profile-name"
    className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
    Profile Name *
  </label>
  <input
    id="profile-name"
    type="text"
    value={profileName}
    onChange={handleProfileNameChange}
    placeholder="e.g., Family Trip to Kerala"
    maxLength={50}
    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
    required
  />
  <div className="flex justify-end">
    <span className="text-xs text-gray-500">{profileName.length}/50</span>
  </div>
</div>
```

### 3. Journey Details Section

**Layout**: Single column form with logical field progression

#### From Station

```tsx
<div className="space-y-2">
  <label
    htmlFor="from-station"
    className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
    From Station *
  </label>
  <input
    id="from-station"
    type="text"
    value={journeyDetails.fromStation}
    onChange={handleFromStationChange}
    placeholder="Station code (e.g., NDLS)"
    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm uppercase"
    pattern="[A-Z]{2,5}"
    maxLength={5}
    required
  />
  <p className="text-xs text-gray-500">Enter 2-5 letter station code</p>
</div>
```

#### To Station

```tsx
<div className="journey-field">
  <label htmlFor="to-station" className="field-label">
    To Station *
  </label>
  <input
    id="to-station"
    type="text"
    value={journeyDetails.toStation}
    onChange={handleToStationChange}
    placeholder="Station code (e.g., BSB)"
    className="station-input"
    pattern="[A-Z]{2,5}"
    maxLength={5}
    required
  />
</div>
```

#### Journey Date

```tsx
<div className="journey-field">
  <label htmlFor="journey-date" className="field-label">
    Journey Date *
  </label>
  <input
    id="journey-date"
    type="date"
    value={journeyDetails.journeyDate}
    onChange={handleJourneyDateChange}
    min={getTodayDate()}
    max={getMaxBookingDate()}
    className="date-input"
    required
  />
</div>
```

#### Train Class

```tsx
<div className="space-y-2">
  <label
    htmlFor="train-class"
    className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
    Class *
  </label>
  <select
    id="train-class"
    value={journeyDetails.trainClass}
    onChange={handleTrainClassChange}
    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm"
    required>
    <option value="">Select Class</option>
    <option value="SL">Sleeper (SL)</option>
    <option value="3A">AC 3 Tier (3A)</option>
    <option value="2A">AC 2 Tier (2A)</option>
    <option value="1A">AC First Class (1A)</option>
    <option value="CC">Chair Car (CC)</option>
    <option value="EC">Executive Chair Car (EC)</option>
  </select>
</div>
```

#### Quota Selection

```tsx
<div className="journey-field">
  <label htmlFor="quota" className="field-label">
    Quota *
  </label>
  <select
    id="quota"
    value={journeyDetails.quota}
    onChange={handleQuotaChange}
    className="quota-select"
    required>
    <option value="">Select Quota</option>
    <option value="GENERAL">General</option>
    <option value="LADIES">Ladies</option>
    <option value="LOWER_BERTH">Lower Berth</option>
    <option value="PERSON_WITH_DISABILITY">Person with Disability</option>
    <option value="SENIOR_CITIZEN">Senior Citizen</option>
    <option value="TATKAL">Tatkal</option>
    <option value="PREMIUM_TATKAL">Premium Tatkal</option>
  </select>
</div>
```

### 4. Dynamic Passenger Details Section

**Core Features:**

- Start with one passenger form
- Add/remove passengers dynamically
- Visual distinction between passenger entries
- Drag-and-drop reordering capability

#### Passenger Container

````tsx
<div className="space-y-4">
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-medium text-gray-900">Passenger Details</h3>
    <button
      type="button"
      onClick={addPassenger}
      disabled={passengers.length >= 6}
      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
      <PlusIcon className="w-3 h-3 mr-1" />
      Add Passenger
    </button>
  </div>

  <div className="space-y-3">
    {passengers.map((passenger, index) => (
      <PassengerCard
        key={passenger.id}
        passenger={passenger}
        index={index}
        onUpdate={updatePassenger}
        onRemove={removePassenger}
        canRemove={passengers.length > 1}
      />
    ))}
  </div>
</div>
```#### Individual Passenger Card

```tsx
interface PassengerCardProps {
  passenger: Passenger
  index: number
  onUpdate: (id: string, updates: Partial<Passenger>) => void
  onRemove: (id: string) => void
  canRemove: boolean
}

const PassengerCard: React.FC<PassengerCardProps> = ({
  passenger,
  index,
  onUpdate,
  onRemove,
  canRemove
}) => (
  <div className="passenger-card">
    <div className="passenger-header">
      <h4 className="passenger-title">Passenger {index + 1}</h4>
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(passenger.id)}
          className="remove-passenger-btn"
          aria-label={`Remove passenger ${index + 1}`}>
          ×
        </button>
      )}
    </div>

    <div className="passenger-fields">
      <div className="field-row">
        <div className="field-col">
          <label htmlFor={`name-${passenger.id}`} className="field-label">
            Full Name *
          </label>
          <input
            id={`name-${passenger.id}`}
            type="text"
            value={passenger.fullName}
            onChange={(e) =>
              onUpdate(passenger.id, { fullName: e.target.value })
            }
            placeholder="As per ID proof"
            className="passenger-name-input"
            required
          />
        </div>

        <div className="field-col field-col-small">
          <label htmlFor={`age-${passenger.id}`} className="field-label">
            Age *
          </label>
          <input
            id={`age-${passenger.id}`}
            type="number"
            value={passenger.age}
            onChange={(e) =>
              onUpdate(passenger.id, { age: parseInt(e.target.value) })
            }
            min="1"
            max="120"
            className="passenger-age-input"
            required
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field-col">
          <label htmlFor={`gender-${passenger.id}`} className="field-label">
            Gender *
          </label>
          <select
            id={`gender-${passenger.id}`}
            value={passenger.gender}
            onChange={(e) =>
              onUpdate(passenger.id, { gender: e.target.value as Gender })
            }
            className="passenger-gender-select"
            required>
            <option value="">Select Gender</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="TRANSGENDER">Transgender</option>
          </select>
        </div>

        <div className="field-col">
          <label htmlFor={`berth-${passenger.id}`} className="field-label">
            Berth Preference
          </label>
          <select
            id={`berth-${passenger.id}`}
            value={passenger.berthPreference}
            onChange={(e) =>
              onUpdate(passenger.id, {
                berthPreference: e.target.value as BerthPreference
              })
            }
            className="passenger-berth-select">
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
)
````

### 5. Action Buttons Section

**Layout**: Vertical button stack with primary and secondary actions

```tsx
<div className="pt-4 border-t border-gray-200 space-y-3">
  <div className="grid grid-cols-2 gap-3">
    <button
      type="button"
      onClick={handleSaveProfile}
      disabled={!isFormValid || isSaving}
      className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
      {isSaving ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500"
            fill="none"
            viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Saving...
        </>
      ) : (
        "Save Profile"
      )}
    </button>

    <button
      type="button"
      onClick={handleAutofillNow}
      disabled={!isFormValid || isAutofilling}
      className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
      {isAutofilling ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
            fill="none"
            viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Filling...
        </>
      ) : (
        "Autofill Now"
      )}
    </button>
  </div>

  <button
    type="button"
    onClick={openOptionsPage}
    className="w-full text-center text-sm text-primary-600 hover:text-primary-800 focus:outline-none focus:underline">
    Advanced Settings
  </button>
</div>
```

````

## State Management

### Local State Structure

```typescript
interface PopupState {
  // Profile management
  profiles: Profile[]
  selectedProfile: Profile | null
  profileName: string

  // Journey details
  journeyDetails: JourneyDetails

  // Passengers
  passengers: Passenger[]

  // UI state
  isLoading: boolean
  isSaving: boolean
  isAutofilling: boolean
  errors: Record<string, string>
  successMessage: string | null
}
````

### Custom Hooks

#### useProfiles Hook

```typescript
const useProfiles = () => {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  const loadProfiles = useCallback(async () => {
    try {
      const stored = await Storage.get("profiles")
      setProfiles(stored || [])
    } catch (error) {
      console.error("Failed to load profiles:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  const saveProfile = useCallback(
    async (profile: Profile) => {
      const updatedProfiles = [...profiles]
      const existingIndex = updatedProfiles.findIndex(
        (p) => p.id === profile.id
      )

      if (existingIndex >= 0) {
        updatedProfiles[existingIndex] = { ...profile, updatedAt: new Date() }
      } else {
        updatedProfiles.push({
          ...profile,
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }

      await Storage.set("profiles", updatedProfiles)
      setProfiles(updatedProfiles)
    },
    [profiles]
  )

  return { profiles, loading, loadProfiles, saveProfile }
}
```

#### useAutofill Hook

```typescript
const useAutofill = () => {
  const [isAutofilling, setIsAutofilling] = useState(false)

  const autofillForm = useCallback(async (data: AutofillData) => {
    setIsAutofilling(true)
    try {
      // Send message to content script
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
      })
      if (tabs[0]?.id) {
        await chrome.tabs.sendMessage(tabs[0].id, {
          type: "AUTOFILL_FORM",
          data
        })
      }
    } catch (error) {
      console.error("Autofill failed:", error)
      throw error
    } finally {
      setIsAutofilling(false)
    }
  }, [])

  return { isAutofilling, autofillForm }
}
```

## Validation Rules

### Form Validation

```typescript
const validateForm = (state: PopupState): ValidationResult => {
  const errors: Record<string, string> = {}

  // Profile name validation
  if (!state.profileName.trim()) {
    errors.profileName = "Profile name is required"
  } else if (state.profileName.length > 50) {
    errors.profileName = "Profile name must be 50 characters or less"
  }

  // Journey details validation
  if (!state.journeyDetails.fromStation.match(/^[A-Z]{2,5}$/)) {
    errors.fromStation = "Invalid station code format"
  }

  if (!state.journeyDetails.toStation.match(/^[A-Z]{2,5}$/)) {
    errors.toStation = "Invalid station code format"
  }

  if (state.journeyDetails.fromStation === state.journeyDetails.toStation) {
    errors.toStation = "Destination must be different from origin"
  }

  if (!state.journeyDetails.journeyDate) {
    errors.journeyDate = "Journey date is required"
  } else if (new Date(state.journeyDetails.journeyDate) < new Date()) {
    errors.journeyDate = "Journey date cannot be in the past"
  }

  // Passenger validation
  state.passengers.forEach((passenger, index) => {
    if (!passenger.fullName.trim()) {
      errors[`passenger-${index}-name`] = "Passenger name is required"
    }

    if (!passenger.age || passenger.age < 1 || passenger.age > 120) {
      errors[`passenger-${index}-age`] = "Valid age is required"
    }

    if (!passenger.gender) {
      errors[`passenger-${index}-gender`] = "Gender is required"
    }
  })

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}
```

## Accessibility Features

### Keyboard Navigation

- Tab order follows logical flow
- All interactive elements focusable
- Custom focus indicators
- Skip links for screen readers

### Screen Reader Support

```tsx
// Example of accessible form structure
<div role="form" aria-labelledby="popup-title">
  <h1 id="popup-title" className="sr-only">
    IRCTC Autofill Form
  </h1>

  <fieldset className="journey-fieldset">
    <legend className="fieldset-legend">Journey Details</legend>
    {/* Journey form fields */}
  </fieldset>

  <fieldset className="passengers-fieldset">
    <legend className="fieldset-legend">Passenger Information</legend>
    {/* Passenger form fields */}
  </fieldset>
</div>
```

### ARIA Labels and Descriptions

```tsx
<button
  onClick={addPassenger}
  aria-label="Add new passenger"
  aria-describedby="passenger-count-desc"
>
  + Add Passenger
</button>
<div id="passenger-count-desc" className="sr-only">
  Currently {passengers.length} of 6 passengers added
</div>
```

## Error Handling

### Error Display Component

```tsx
const ErrorDisplay: React.FC<{ errors: Record<string, string> }> = ({
  errors
}) => {
  if (Object.keys(errors).length === 0) return null

  return (
    <div className="error-summary" role="alert" aria-live="polite">
      <h3 className="error-title">Please fix the following errors:</h3>
      <ul className="error-list">
        {Object.entries(errors).map(([field, message]) => (
          <li key={field} className="error-item">
            <a href={`#${field}`} className="error-link">
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### Success Feedback

```tsx
const SuccessMessage: React.FC<{ message: string; onDismiss: () => void }> = ({
  message,
  onDismiss
}) => (
  <div className="success-banner" role="alert" aria-live="polite">
    <span className="success-text">{message}</span>
    <button
      onClick={onDismiss}
      className="success-dismiss"
      aria-label="Dismiss success message">
      ×
    </button>
  </div>
)
```

## Performance Optimizations

### Component Memoization

```tsx
const PassengerCard = React.memo<PassengerCardProps>(
  ({ passenger, index, onUpdate, onRemove, canRemove }) => {
    // Component implementation
  },
  (prevProps, nextProps) => {
    return (
      prevProps.passenger === nextProps.passenger &&
      prevProps.index === nextProps.index &&
      prevProps.canRemove === nextProps.canRemove
    )
  }
)
```

### Debounced Input Handling

```tsx
const useDebouncedValue = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};
```

## Testing Strategy

### Unit Tests

```typescript
describe('PopupPage', () => {
  test('renders with default state', () => {
    render(<PopupPage />);
    expect(screen.getByLabelText('Profile Name')).toBeInTheDocument();
  });

  test('validates required fields', () => {
    const { getByRole } = render(<PopupPage />);
    fireEvent.click(getByRole('button', { name: 'Autofill Now' }));
    expect(screen.getByText('Profile name is required')).toBeInTheDocument();
  });

  test('adds and removes passengers', () => {
    render(<PopupPage />);
    fireEvent.click(screen.getByText('+ Add Passenger'));
    expect(screen.getByText('Passenger 2')).toBeInTheDocument();
  });
});
```

### Integration Tests

```typescript
describe('Profile Management', () => {
  test('saves and loads profiles', async () => {
    const mockStorage = {
      get: jest.fn().mockResolvedValue([]),
      set: jest.fn().mockResolvedValue(undefined)
    };

    render(<PopupPage storage={mockStorage} />);

    // Fill form and save
    fireEvent.change(screen.getByLabelText('Profile Name'), {
      target: { value: 'Test Profile' }
    });
    fireEvent.click(screen.getByText('Save Profile'));

    await waitFor(() => {
      expect(mockStorage.set).toHaveBeenCalledWith('profiles', expect.any(Array));
    });
  });
});
```

---

**Document Version**: 1.0  
**Last Updated**: October 1, 2025  
**Author**: UI/UX Team  
**Review Status**: Ready for Implementation
