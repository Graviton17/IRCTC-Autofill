// Export all utility functions from a central location

export * from "./classNames"
export * from "./helpers"
export * from "./storage"
export * from "./enhancedStorage"
export * from "./crypto"
export * from "./validation"
export * from "./enhancedValidation"
export * from "./errorHandling"
export * from "./formUtils"

// Re-export commonly used utilities with shorter names
export { cn } from "./classNames"
export { storageManager } from "./storage"
export {
  generateId,
  formatDate,
  formatDateShort,
  formatTime,
  formatRelativeTime,
  formatFileSize,
  debounce,
  throttle,
  downloadJson,
  safeJsonParse,
  isValidEmail,
  isValidPhoneNumber,
  titleCase,
  truncate,
  sleep,
  copyToClipboard,
  getMinDate,
  getMaxDate,
  searchStations,
  formatStationDisplay
} from "./helpers"
export {
  validatePassenger,
  validateJourneyDetails,
  validateProfile,
  formatValidationErrors,
  hasValidationErrors
} from "./validation"
