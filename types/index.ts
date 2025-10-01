// Core data types for the IRCTC Autofill Extension

export interface Profile {
  id: string
  name: string
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
  journey: JourneyDetails
  passengers: Passenger[]
  usageCount?: number // Track how many times this profile has been used
}

export interface JourneyDetails {
  from: Station
  to: Station
  departureDate: string // ISO date string
  returnDate?: string // ISO date string for return journey
  journeyClass: TrainClass
  quota: QuotaType
  isReturnJourney: boolean
  class?: string // Legacy support for class display
}

export interface Station {
  code: string
  name: string
}

export interface Passenger {
  id: string
  name: string
  age: number
  gender: Gender
  berth: BerthPreference
  nationality: string
  phoneNumber?: string
  email?: string
  idType?: IdentityType
  idNumber?: string
  isChild: boolean
  isPrimaryPassenger: boolean
}

// Enums for dropdown options
export enum TrainClass {
  SLEEPER = "SL",
  AC_3_TIER = "3A",
  AC_2_TIER = "2A",
  AC_1_TIER = "1A",
  AC_CHAIR_CAR = "CC",
  SECOND_SITTING = "2S",
  EXECUTIVE_CHAIR_CAR = "EC",
  ANUBHUTI = "EA",
  VISTADOME_AC = "VC"
}

export enum QuotaType {
  GENERAL = "GN",
  LADIES = "LD",
  SENIOR_CITIZEN = "SS",
  DIVYANGJAN = "HP",
  TATKAL = "TQ",
  PREMIUM_TATKAL = "PT",
  YUVA = "YU",
  DEFENCE = "DF",
  DUTY_PASS = "DP"
}

export enum Gender {
  MALE = "M",
  FEMALE = "F",
  TRANSGENDER = "T"
}

export enum BerthPreference {
  NO_PREFERENCE = "NP",
  LOWER = "LB",
  MIDDLE = "MB",
  UPPER = "UB",
  SIDE_LOWER = "SL",
  SIDE_UPPER = "SU",
  WINDOW = "WS"
}

export enum IdentityType {
  AADHAAR = "Aadhaar",
  PAN = "PAN",
  VOTER_ID = "Voter ID",
  PASSPORT = "Passport",
  DRIVING_LICENSE = "Driving License",
  RATION_CARD = "Ration Card"
}

// Settings and configuration types
export interface AppSettings {
  autofillBehavior: AutofillBehavior
  notifications: NotificationSettings
  ui: UISettings
  privacy: PrivacySettings
}

export interface AutofillBehavior {
  autoSubmit: boolean
  fillDelay: number // milliseconds
  skipConfirmation: boolean
  autoSelectProfile: boolean
  retryOnFailure: boolean
  maxRetries: number
}

export interface NotificationSettings {
  showSuccess: boolean
  showErrors: boolean
  showWarnings: boolean
  position: "top-right" | "top-left" | "bottom-right" | "bottom-left"
  autoHide: boolean
  hideDelay: number // milliseconds
}

export interface UISettings {
  theme: "light" | "dark" | "auto"
  compactMode: boolean
  showAdvancedOptions: boolean
  defaultView: "popup" | "options"
  animationsEnabled: boolean
}

export interface PrivacySettings {
  rememberLastProfile: boolean
  encryptData: boolean
  autoLogout: boolean
  logoutDelay: number // minutes
  shareUsageData: boolean
}

// Extension-wide settings interface for options page
export interface ExtensionSettings {
  autofillBehavior: AutofillBehavior
  notifications: NotificationSettings
  ui: UISettings
  privacy: PrivacySettings
  version: string
  lastUpdated: Date
  // Additional properties used in GlobalSettings
  autoFillEnabled: boolean
  autoSave: boolean
  notificationsEnabled: boolean
  keyboardShortcuts: boolean
  theme: "light" | "dark" | "auto"
  animationSpeed: "slow" | "normal" | "fast"
  defaultQuota: string
  defaultClass: string
  debugMode: boolean
}

// Validation and error types
export interface ValidationError {
  field: string
  message: string
  code: string
}

export interface FormErrors {
  journey?: ValidationError[]
  passengers?: { [passengerIndex: number]: ValidationError[] }
  profile?: ValidationError[]
}

// API and response types
export interface AutofillResult {
  success: boolean
  message: string
  errors?: string[]
  filledFields: string[]
  skippedFields: string[]
  executionTime: number
}

export interface StorageData {
  profiles: Profile[]
  settings: AppSettings
  lastUsedProfile?: string
  version: string
  exportDate?: string
  sanitized?: boolean
}

// Component prop types
export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface DropdownProps {
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  error?: string
  className?: string
}

export interface ButtonProps {
  variant: "primary" | "secondary" | "outline" | "ghost" | "danger"
  size: "sm" | "md" | "lg"
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
  className?: string
  children: React.ReactNode
}

export interface InputProps {
  type: "text" | "email" | "tel" | "number" | "date"
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  error?: string
  required?: boolean
  className?: string
}

// Navigation and routing types for options page
export type OptionsView = "profiles" | "settings" | "import-export" | "help"

export interface NavigationItem {
  id: OptionsView
  label: string
  icon: string // Lucide icon name
  description?: string
}

// Backup and restore types
export interface BackupData {
  version: string
  timestamp: Date
  profiles: Profile[]
  settings: AppSettings
  metadata: {
    extensionVersion: string
    browserName: string
    profileCount: number
  }
}

export interface ImportResult {
  success: boolean
  message: string
  profilesImported: number
  profilesSkipped: number
  errors?: string[]
}

// Validation result type
export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

// Event and message types for background communication
export interface ExtensionMessage {
  type: MessageType
  payload: any
  requestId?: string
}

export enum MessageType {
  AUTOFILL_REQUEST = "AUTOFILL_REQUEST",
  AUTOFILL_RESPONSE = "AUTOFILL_RESPONSE",
  GET_PROFILES = "GET_PROFILES",
  SAVE_PROFILE = "SAVE_PROFILE",
  DELETE_PROFILE = "DELETE_PROFILE",
  UPDATE_SETTINGS = "UPDATE_SETTINGS",
  CHECK_PAGE_COMPATIBILITY = "CHECK_PAGE_COMPATIBILITY"
}

// Constants for validation
export const VALIDATION_RULES = {
  passenger: {
    name: {
      minLength: 2,
      maxLength: 50,
      pattern: /^[a-zA-Z\s]+$/
    },
    age: {
      min: 0,
      max: 120
    },
    phoneNumber: {
      pattern: /^[6-9]\d{9}$/
    },
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    }
  },
  profile: {
    name: {
      minLength: 1,
      maxLength: 30
    }
  }
} as const

// Station data type for autocomplete
export interface StationData {
  code: string
  name: string
  state: string
  zone: string
}
