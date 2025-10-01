/**
 * Comprehensive error handling and validation system for IRCTC Autofill Extension
 */

// Error types for better categorization
export enum ErrorType {
  VALIDATION = "validation",
  NETWORK = "network",
  STORAGE = "storage",
  AUTOFILL = "autofill",
  PERMISSION = "permission",
  UNKNOWN = "unknown"
}

// Error severity levels
export enum ErrorSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical"
}

// Base error interface
export interface AppError {
  id: string
  type: ErrorType
  severity: ErrorSeverity
  message: string
  details?: string
  field?: string
  context?: string
  timestamp: Date
  userMessage: string
  recoverable: boolean
  retryable: boolean
}

// Error context for better debugging
export interface ErrorContext {
  component?: string
  function?: string
  userId?: string
  profileId?: string
  pageUrl?: string
  userAgent?: string
  extensionVersion?: string
}

/**
 * Central error handler class
 */
export class ErrorHandler {
  private static instance: ErrorHandler
  private errors: AppError[] = []
  private maxErrors = 50 // Keep only recent errors
  private errorCallbacks: ((error: AppError) => void)[] = []

  private constructor() {}

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler()
    }
    return ErrorHandler.instance
  }

  /**
   * Create and handle a new error
   */
  handleError(
    type: ErrorType,
    severity: ErrorSeverity,
    message: string,
    details?: string,
    context?: ErrorContext,
    field?: string
  ): AppError {
    const error: AppError = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      severity,
      message,
      details,
      field,
      context: context ? this.stringifyContext(context) : undefined,
      timestamp: new Date(),
      userMessage: this.generateUserMessage(type, message),
      recoverable: this.isRecoverable(type, severity),
      retryable: this.isRetryable(type, severity)
    }

    this.addError(error)
    this.notifyCallbacks(error)

    // Log critical errors to console
    if (severity === ErrorSeverity.CRITICAL) {
      console.error("Critical Error:", error)
    }

    return error
  }

  /**
   * Add error to collection
   */
  private addError(error: AppError): void {
    this.errors.unshift(error)

    // Keep only recent errors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(0, this.maxErrors)
    }
  }

  /**
   * Generate user-friendly error message
   */
  private generateUserMessage(type: ErrorType, message: string): string {
    const userMessages: Record<ErrorType, string> = {
      [ErrorType.VALIDATION]: "Please check your input and try again.",
      [ErrorType.NETWORK]:
        "Please check your internet connection and try again.",
      [ErrorType.STORAGE]: "Unable to save data. Please try again.",
      [ErrorType.AUTOFILL]:
        "Autofill failed. Please verify you are on the IRCTC website.",
      [ErrorType.PERMISSION]:
        "Permission required. Please check browser settings.",
      [ErrorType.UNKNOWN]: "An unexpected error occurred. Please try again."
    }

    return userMessages[type] || message
  }

  /**
   * Determine if error is recoverable
   */
  private isRecoverable(type: ErrorType, severity: ErrorSeverity): boolean {
    if (severity === ErrorSeverity.CRITICAL) return false

    const recoverableTypes = [
      ErrorType.VALIDATION,
      ErrorType.NETWORK,
      ErrorType.AUTOFILL
    ]

    return recoverableTypes.includes(type)
  }

  /**
   * Determine if error is retryable
   */
  private isRetryable(type: ErrorType, severity: ErrorSeverity): boolean {
    if (severity === ErrorSeverity.CRITICAL) return false

    const retryableTypes = [
      ErrorType.NETWORK,
      ErrorType.STORAGE,
      ErrorType.AUTOFILL
    ]

    return retryableTypes.includes(type)
  }

  /**
   * Convert context object to string
   */
  private stringifyContext(context: ErrorContext): string {
    try {
      return JSON.stringify(context, null, 2)
    } catch {
      return "Unable to serialize context"
    }
  }

  /**
   * Subscribe to error notifications
   */
  onError(callback: (error: AppError) => void): () => void {
    this.errorCallbacks.push(callback)

    // Return unsubscribe function
    return () => {
      const index = this.errorCallbacks.indexOf(callback)
      if (index > -1) {
        this.errorCallbacks.splice(index, 1)
      }
    }
  }

  /**
   * Notify all subscribers
   */
  private notifyCallbacks(error: AppError): void {
    this.errorCallbacks.forEach((callback) => {
      try {
        callback(error)
      } catch (err) {
        console.error("Error callback failed:", err)
      }
    })
  }

  /**
   * Get all errors
   */
  getErrors(): AppError[] {
    return [...this.errors]
  }

  /**
   * Get errors by type
   */
  getErrorsByType(type: ErrorType): AppError[] {
    return this.errors.filter((error) => error.type === type)
  }

  /**
   * Get errors by severity
   */
  getErrorsBySeverity(severity: ErrorSeverity): AppError[] {
    return this.errors.filter((error) => error.severity === severity)
  }

  /**
   * Clear all errors
   */
  clearErrors(): void {
    this.errors = []
  }

  /**
   * Clear errors by type
   */
  clearErrorsByType(type: ErrorType): void {
    this.errors = this.errors.filter((error) => error.type !== type)
  }
}

/**
 * Validation utilities with detailed error reporting
 */
export class ValidationUtils {
  private static errorHandler = ErrorHandler.getInstance()

  /**
   * Validate journey details
   */
  static validateJourney(
    journey: Partial<any>,
    context: ErrorContext = {}
  ): AppError[] {
    const errors: AppError[] = []

    // From station validation
    if (!journey.from?.code) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "From station is required",
          "Please select a departure station",
          context,
          "from"
        )
      )
    } else if (!/^[A-Z]{2,5}$/.test(journey.from.code)) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Invalid from station code format",
          "Station code should be 2-5 uppercase letters",
          context,
          "from"
        )
      )
    }

    // To station validation
    if (!journey.to?.code) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "To station is required",
          "Please select a destination station",
          context,
          "to"
        )
      )
    } else if (!/^[A-Z]{2,5}$/.test(journey.to.code)) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Invalid to station code format",
          "Station code should be 2-5 uppercase letters",
          context,
          "to"
        )
      )
    }

    // Same station check
    if (
      journey.from?.code &&
      journey.to?.code &&
      journey.from.code === journey.to.code
    ) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "From and to stations cannot be the same",
          "Please select different departure and destination stations",
          context,
          "to"
        )
      )
    }

    // Departure date validation
    if (!journey.departureDate) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Departure date is required",
          "Please select a departure date",
          context,
          "departureDate"
        )
      )
    } else {
      const depDate = new Date(journey.departureDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (depDate < today) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.HIGH,
            "Departure date cannot be in the past",
            "Please select a future date",
            context,
            "departureDate"
          )
        )
      }

      // Check if date is too far in future (IRCTC booking limit)
      const maxBookingDate = new Date()
      maxBookingDate.setDate(maxBookingDate.getDate() + 120) // 4 months

      if (depDate > maxBookingDate) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            "Departure date is too far in the future",
            "IRCTC allows booking only up to 4 months in advance",
            context,
            "departureDate"
          )
        )
      }
    }

    // Return date validation (if provided)
    if (journey.returnDate) {
      const retDate = new Date(journey.returnDate)
      const depDate = new Date(journey.departureDate)

      if (retDate <= depDate) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.HIGH,
            "Return date must be after departure date",
            "Please select a return date after your departure",
            context,
            "returnDate"
          )
        )
      }
    }

    // Journey class validation
    if (!journey.journeyClass) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Journey class is required",
          "Please select a travel class",
          context,
          "journeyClass"
        )
      )
    }

    return errors
  }

  /**
   * Validate passenger details
   */
  static validatePassenger(
    passenger: any,
    index: number,
    context: ErrorContext = {}
  ): AppError[] {
    const errors: AppError[] = []
    const fieldPrefix = `passenger[${index}]`

    // Name validation
    if (!passenger.name?.trim()) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          `Passenger ${index + 1} name is required`,
          "Please enter the passenger name",
          context,
          `${fieldPrefix}.name`
        )
      )
    } else {
      const name = passenger.name.trim()

      if (name.length < 2) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            `Passenger ${index + 1} name is too short`,
            "Name must be at least 2 characters long",
            context,
            `${fieldPrefix}.name`
          )
        )
      }

      if (!/^[A-Za-z\s]+$/.test(name)) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            `Passenger ${index + 1} name contains invalid characters`,
            "Name should only contain letters and spaces",
            context,
            `${fieldPrefix}.name`
          )
        )
      }

      if (name.length > 50) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            `Passenger ${index + 1} name is too long`,
            "Name must be less than 50 characters",
            context,
            `${fieldPrefix}.name`
          )
        )
      }
    }

    // Age validation
    if (!passenger.age) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          `Passenger ${index + 1} age is required`,
          "Please enter the passenger age",
          context,
          `${fieldPrefix}.age`
        )
      )
    } else {
      const age = Number(passenger.age)

      if (isNaN(age) || age < 1 || age > 120) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.HIGH,
            `Passenger ${index + 1} age is invalid`,
            "Age must be between 1 and 120",
            context,
            `${fieldPrefix}.age`
          )
        )
      }

      // Child/adult berth preference validation
      if (age < 5 && passenger.berth && passenger.berth !== "NO_PREFERENCE") {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            `Passenger ${index + 1}: Children under 5 cannot have berth preferences`,
            "Children under 5 travel without a separate berth",
            context,
            `${fieldPrefix}.berth`
          )
        )
      }
    }

    // Gender validation
    if (!passenger.gender) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          `Passenger ${index + 1} gender is required`,
          "Please select the passenger gender",
          context,
          `${fieldPrefix}.gender`
        )
      )
    }

    // Contact details validation for primary passenger
    if (passenger.isPrimaryPassenger || index === 0) {
      if (
        passenger.phoneNumber &&
        !/^[6-9]\d{9}$/.test(passenger.phoneNumber)
      ) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            "Invalid mobile number format",
            "Mobile number should be 10 digits starting with 6-9",
            context,
            `${fieldPrefix}.phoneNumber`
          )
        )
      }

      if (
        passenger.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passenger.email)
      ) {
        errors.push(
          this.errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            "Invalid email format",
            "Please enter a valid email address",
            context,
            `${fieldPrefix}.email`
          )
        )
      }
    }

    return errors
  }

  /**
   * Validate profile data
   */
  static validateProfile(profile: any, context: ErrorContext = {}): AppError[] {
    const errors: AppError[] = []

    // Profile name validation
    if (!profile.name?.trim()) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Profile name is required",
          "Please enter a profile name",
          context,
          "name"
        )
      )
    } else if (profile.name.trim().length < 3) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Profile name is too short",
          "Profile name must be at least 3 characters long",
          context,
          "name"
        )
      )
    }

    // Journey validation
    const journeyErrors = this.validateJourney(profile.journey, {
      ...context,
      component: "Profile.Journey"
    })
    errors.push(...journeyErrors)

    // Passengers validation
    if (!profile.passengers || profile.passengers.length === 0) {
      errors.push(
        this.errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "At least one passenger is required",
          "Please add passenger details",
          context,
          "passengers"
        )
      )
    } else {
      profile.passengers.forEach((passenger: any, index: number) => {
        const passengerErrors = this.validatePassenger(passenger, index, {
          ...context,
          component: "Profile.Passenger"
        })
        errors.push(...passengerErrors)
      })
    }

    return errors
  }
}

/**
 * User feedback manager for displaying errors and messages
 */
export class FeedbackManager {
  private static instance: FeedbackManager
  private notifications: Map<string, HTMLElement> = new Map()

  private constructor() {}

  static getInstance(): FeedbackManager {
    if (!FeedbackManager.instance) {
      FeedbackManager.instance = new FeedbackManager()
    }
    return FeedbackManager.instance
  }

  /**
   * Show error notification
   */
  showError(error: AppError, duration: number = 5000): void {
    this.showNotification(error.userMessage, "error", duration)
  }

  /**
   * Show success notification
   */
  showSuccess(message: string, duration: number = 3000): void {
    this.showNotification(message, "success", duration)
  }

  /**
   * Show warning notification
   */
  showWarning(message: string, duration: number = 4000): void {
    this.showNotification(message, "warning", duration)
  }

  /**
   * Show info notification
   */
  showInfo(message: string, duration: number = 3000): void {
    this.showNotification(message, "info", duration)
  }

  /**
   * Show notification with custom styling
   */
  private showNotification(
    message: string,
    type: "error" | "success" | "warning" | "info",
    duration: number
  ): void {
    const id = `notification_${Date.now()}`

    // Create notification element
    const notification = document.createElement("div")
    notification.id = id
    notification.className = `feedback-notification feedback-${type}`

    // Styling
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      padding: 12px 16px;
      border-radius: 8px;
      color: white;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      max-width: 400px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: slideInRight 0.3s ease-out;
      cursor: pointer;
    `

    // Type-specific colors
    const colors = {
      error: "#EF4444",
      success: "#10B981",
      warning: "#F59E0B",
      info: "#3B82F6"
    }
    notification.style.backgroundColor = colors[type]

    notification.textContent = message

    // Add click to dismiss
    notification.addEventListener("click", () => {
      this.removeNotification(id)
    })

    // Add to DOM and track
    document.body.appendChild(notification)
    this.notifications.set(id, notification)

    // Auto-remove after duration
    setTimeout(() => {
      this.removeNotification(id)
    }, duration)

    // Add required CSS if not present
    this.ensureNotificationStyles()
  }

  /**
   * Remove notification
   */
  private removeNotification(id: string): void {
    const notification = this.notifications.get(id)
    if (notification && notification.parentNode) {
      notification.style.animation = "slideOutRight 0.3s ease-in"
      setTimeout(() => {
        notification.remove()
        this.notifications.delete(id)
      }, 300)
    }
  }

  /**
   * Ensure CSS animations are available
   */
  private ensureNotificationStyles(): void {
    if (!document.getElementById("feedback-styles")) {
      const style = document.createElement("style")
      style.id = "feedback-styles"
      style.textContent = `
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
        
        .feedback-notification:hover {
          opacity: 0.9;
          transform: scale(1.02);
          transition: all 0.2s ease;
        }
      `
      document.head.appendChild(style)
    }
  }

  /**
   * Clear all notifications
   */
  clearAll(): void {
    this.notifications.forEach((_, id) => {
      this.removeNotification(id)
    })
  }
}

// Global error handler instance
export const errorHandler = ErrorHandler.getInstance()
export const feedbackManager = FeedbackManager.getInstance()

// Set up global error handling
if (typeof window !== "undefined") {
  window.addEventListener("error", (event) => {
    errorHandler.handleError(
      ErrorType.UNKNOWN,
      ErrorSeverity.HIGH,
      event.message,
      `${event.filename}:${event.lineno}:${event.colno}`,
      {
        component: "Global",
        function: "window.onerror"
      }
    )
  })

  window.addEventListener("unhandledrejection", (event) => {
    errorHandler.handleError(
      ErrorType.UNKNOWN,
      ErrorSeverity.HIGH,
      "Unhandled Promise Rejection",
      event.reason?.toString() || "Unknown rejection reason",
      {
        component: "Global",
        function: "unhandledrejection"
      }
    )
  })
}
