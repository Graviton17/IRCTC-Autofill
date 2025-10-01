// Constants used throughout the application

// Extension metadata
export const EXTENSION_INFO = {
  NAME: "IRCTC Autofill",
  VERSION: "1.0.0",
  DESCRIPTION: "Automated form filling for IRCTC train booking",
  STORAGE_KEY_PREFIX: "irctc_autofill_"
} as const

// Storage keys
export const STORAGE_KEYS = {
  PROFILES: "profiles",
  SETTINGS: "settings",
  LAST_USED_PROFILE: "lastUsedProfile",
  STATION_CACHE: "stationCache",
  VERSION: "version"
} as const

// Default values
export const DEFAULT_SETTINGS = {
  autofillBehavior: {
    autoSubmit: false,
    fillDelay: 500,
    skipConfirmation: false,
    autoSelectProfile: true,
    retryOnFailure: true,
    maxRetries: 3
  },
  notifications: {
    showSuccess: true,
    showErrors: true,
    showWarnings: true,
    position: "top-right" as const,
    autoHide: true,
    hideDelay: 5000
  },
  ui: {
    theme: "light" as const,
    compactMode: false,
    showAdvancedOptions: false,
    defaultView: "popup" as const,
    animationsEnabled: true
  },
  privacy: {
    rememberLastProfile: true,
    encryptData: false,
    autoLogout: false,
    logoutDelay: 30,
    shareUsageData: false
  }
} as const

// IRCTC form selectors (for content script)
export const IRCTC_SELECTORS = {
  // Station selection
  FROM_STATION: 'input[placeholder*="From"]',
  TO_STATION: 'input[placeholder*="To"]',

  // Date selection
  DEPARTURE_DATE: 'input[placeholder*="Departure"]',
  RETURN_DATE: 'input[placeholder*="Return"]',

  // Class and quota
  CLASS_DROPDOWN: 'select[formcontrolname="journeyClass"]',
  QUOTA_DROPDOWN: 'select[formcontrolname="quota"]',

  // Passenger details
  PASSENGER_NAME: 'input[placeholder*="Passenger Name"]',
  PASSENGER_AGE: 'input[placeholder*="Age"]',
  PASSENGER_GENDER: 'select[formcontrolname="passengerGender"]',
  PASSENGER_BERTH: 'select[formcontrolname="berthChoice"]',

  // Contact details
  MOBILE_NUMBER: 'input[placeholder*="Mobile"]',
  EMAIL_ID: 'input[placeholder*="Email"]',

  // Submit buttons
  SEARCH_BUTTON: 'button[type="submit"]',
  BOOK_NOW_BUTTON: 'button:contains("Book Now")',

  // Common containers
  PASSENGER_FORM: ".passenger-form",
  JOURNEY_FORM: ".journey-details",
  BOOKING_FORM: ".booking-form"
} as const

// Validation messages
export const VALIDATION_MESSAGES = {
  REQUIRED: "This field is required",
  INVALID_EMAIL: "Please enter a valid email address",
  INVALID_PHONE: "Please enter a valid 10-digit mobile number",
  INVALID_AGE: "Age must be between 0 and 120",
  INVALID_NAME: "Name must contain only letters and spaces",
  MIN_LENGTH: (min: number) => `Minimum length is ${min} characters`,
  MAX_LENGTH: (max: number) => `Maximum length is ${max} characters`,
  DUPLICATE_PROFILE_NAME: "A profile with this name already exists",
  INVALID_DATE: "Please select a valid date",
  FUTURE_DATE_REQUIRED: "Date must be in the future",
  INVALID_STATION: "Please select a valid station",
  SAME_STATION_ERROR: "From and To stations cannot be the same"
} as const

// Success messages
export const SUCCESS_MESSAGES = {
  PROFILE_SAVED: "Profile saved successfully",
  PROFILE_DELETED: "Profile deleted successfully",
  SETTINGS_UPDATED: "Settings updated successfully",
  AUTOFILL_COMPLETED: "Form filled successfully",
  DATA_IMPORTED: "Data imported successfully",
  DATA_EXPORTED: "Data exported successfully"
} as const

// Error messages
export const ERROR_MESSAGES = {
  PROFILE_NOT_FOUND: "Profile not found",
  AUTOFILL_FAILED: "Failed to fill the form",
  INVALID_PAGE: "This page is not supported",
  STORAGE_ERROR: "Failed to save data",
  IMPORT_ERROR: "Failed to import data",
  EXPORT_ERROR: "Failed to export data",
  NETWORK_ERROR: "Network error occurred",
  GENERIC_ERROR: "An unexpected error occurred"
} as const

// UI Constants
export const UI_CONSTANTS = {
  POPUP: {
    WIDTH: 400,
    MIN_HEIGHT: 600,
    MAX_HEIGHT: 800
  },
  OPTIONS: {
    SIDEBAR_WIDTH: 240,
    MAIN_CONTENT_PADDING: 24
  },
  ANIMATIONS: {
    DURATION_FAST: 150,
    DURATION_NORMAL: 200,
    DURATION_SLOW: 300
  },
  DEBOUNCE_DELAY: 300,
  AUTOSAVE_DELAY: 1000
} as const

// Date and time formats
export const DATE_FORMATS = {
  DISPLAY: "DD/MM/YYYY",
  ISO: "YYYY-MM-DD",
  IRCTC: "DD-MM-YYYY"
} as const

// File export settings
export const EXPORT_SETTINGS = {
  FILENAME_PREFIX: "irctc-autofill-backup",
  FILE_EXTENSION: ".json",
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  MIME_TYPE: "application/json"
} as const

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_ANALYTICS: false,
  ENABLE_BETA_FEATURES: false,
  ENABLE_OFFLINE_MODE: true,
  ENABLE_AUTO_UPDATE: true
} as const
