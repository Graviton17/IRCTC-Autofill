/**
 * Enhanced error handling and notification system
 * Implements comprehensive error management from master implementation plan
 */

import React from "react"

import type { ValidationError, ValidationResult } from "../types"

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

export interface ErrorDetails {
  code: string
  message: string
  field?: string
  context?: Record<string, any>
  timestamp: number
  severity: "low" | "medium" | "high" | "critical"
}

export interface NotificationOptions {
  title: string
  message: string
  type: "success" | "warning" | "error" | "info"
  duration?: number
  actions?: NotificationAction[]
  persistent?: boolean
}

export interface NotificationAction {
  label: string
  action: () => void
  style?: "primary" | "secondary"
}

export interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: any
  recoverable: boolean
}

/**
 * Enhanced error manager with categorization and recovery
 */
export class EnhancedErrorManager {
  private static instance: EnhancedErrorManager
  private errorLog: ErrorDetails[] = []
  private maxLogSize = 100
  private notificationQueue: NotificationOptions[] = []

  private constructor() {}

  static getInstance(): EnhancedErrorManager {
    if (!EnhancedErrorManager.instance) {
      EnhancedErrorManager.instance = new EnhancedErrorManager()
    }
    return EnhancedErrorManager.instance
  }

  /**
   * Log error with context and severity
   */
  logError(
    error: Error | string,
    context?: Record<string, any>,
    severity: ErrorDetails["severity"] = "medium"
  ): ErrorDetails {
    const errorDetails: ErrorDetails = {
      code: error instanceof Error ? error.name : "GENERAL_ERROR",
      message: error instanceof Error ? error.message : error,
      context: { ...context },
      timestamp: Date.now(),
      severity
    }

    // Add to error log
    this.errorLog.unshift(errorDetails)
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize)
    }

    // Log to console based on severity
    switch (severity) {
      case "critical":
        console.error("CRITICAL ERROR:", errorDetails)
        break
      case "high":
        console.error("HIGH SEVERITY ERROR:", errorDetails)
        break
      case "medium":
        console.warn("MEDIUM SEVERITY ERROR:", errorDetails)
        break
      case "low":
        console.log("LOW SEVERITY ERROR:", errorDetails)
        break
    }

    return errorDetails
  }

  /**
   * Handle validation errors with user-friendly messages
   */
  handleValidationErrors(
    errors: ValidationError[] | ValidationResult,
    context?: string
  ): NotificationOptions[] {
    const notifications: NotificationOptions[] = []

    const errorList = Array.isArray(errors)
      ? errors
      : errors.errors.map((msg) => ({
          field: "unknown",
          message: msg,
          code: "VALIDATION_ERROR"
        }))

    if (errorList.length === 0) return notifications

    // Group errors by field
    const errorsByField = errorList.reduce(
      (acc, error) => {
        const field = error.field || "general"
        if (!acc[field]) acc[field] = []
        acc[field].push(error)
        return acc
      },
      {} as Record<string, ValidationError[]>
    )

    // Create notifications for each field
    Object.entries(errorsByField).forEach(([field, fieldErrors]) => {
      const messages = fieldErrors.map((e) => e.message).join(", ")
      const title = context ? `${context}: ${field}` : field

      notifications.push({
        title: this.capitalize(title),
        message: messages,
        type: "error",
        duration: 5000
      })

      // Log validation error
      this.logError(
        `Validation error in ${field}: ${messages}`,
        { field, errors: fieldErrors, context },
        "low"
      )
    })

    return notifications
  }

  /**
   * Handle storage errors with recovery options
   */
  handleStorageError(
    error: Error,
    operation: string,
    data?: any
  ): NotificationOptions {
    this.logError(error, { operation, data }, "high")

    const isQuotaError =
      error.message.includes("quota") || error.message.includes("storage")
    const isNetworkError =
      error.message.includes("network") || error.message.includes("fetch")

    let message = "An error occurred while accessing storage."
    let actions: NotificationAction[] = []

    if (isQuotaError) {
      message =
        "Storage quota exceeded. Please clear some data or export profiles."
      actions = [
        {
          label: "Clear Data",
          action: () => this.showDataCleanupDialog(),
          style: "primary"
        },
        {
          label: "Export Data",
          action: () => this.triggerDataExport(),
          style: "secondary"
        }
      ]
    } else if (isNetworkError) {
      message =
        "Network error occurred. Please check your connection and try again."
      actions = [
        {
          label: "Retry",
          action: () => this.retryLastOperation(),
          style: "primary"
        }
      ]
    }

    return {
      title: `Storage Error: ${operation}`,
      message,
      type: "error",
      persistent: true,
      actions
    }
  }

  /**
   * Handle network/API errors
   */
  handleNetworkError(
    error: Error,
    endpoint?: string,
    retryCount = 0
  ): NotificationOptions {
    this.logError(error, { endpoint, retryCount }, "medium")

    const isTimeoutError = error.message.includes("timeout")
    const isConnectionError =
      error.message.includes("connection") || error.message.includes("network")

    let message = "Network request failed. Please check your connection."
    let actions: NotificationAction[] = []

    if (retryCount < 3) {
      actions.push({
        label: "Retry",
        action: () => this.retryNetworkRequest(endpoint, retryCount + 1),
        style: "primary"
      })
    }

    if (isTimeoutError) {
      message = "Request timed out. Please try again or check your connection."
    } else if (isConnectionError) {
      message = "Unable to connect. Please check your internet connection."
    }

    return {
      title: "Network Error",
      message,
      type: "error",
      duration: 8000,
      actions
    }
  }

  /**
   * Handle IRCTC website compatibility errors
   */
  handleCompatibilityError(
    issue: string,
    details?: Record<string, any>
  ): NotificationOptions {
    this.logError(`IRCTC compatibility issue: ${issue}`, details, "high")

    return {
      title: "IRCTC Website Compatibility",
      message: `The IRCTC website may have changed. ${issue}. Please report this issue.`,
      type: "warning",
      persistent: true,
      actions: [
        {
          label: "Report Issue",
          action: () => this.openIssueReporter(),
          style: "primary"
        },
        {
          label: "Manual Fill",
          action: () => this.showManualFillGuide(),
          style: "secondary"
        }
      ]
    }
  }

  /**
   * Create user-friendly error messages
   */
  createUserFriendlyMessage(error: Error, context?: string): string {
    const errorMessages: Record<string, string> = {
      NetworkError:
        "Unable to connect to the internet. Please check your connection.",
      QuotaExceededError: "Storage space is full. Please clear some data.",
      NotFoundError: "The requested data was not found.",
      SecurityError: "Security restrictions prevented this action.",
      ValidationError: "Please check your input and try again.",
      TimeoutError: "The operation took too long. Please try again.",
      PermissionError: "Permission denied. Please check your browser settings."
    }

    const friendlyMessage =
      errorMessages[error.name] || errorMessages["ValidationError"]

    if (context) {
      return `${context}: ${friendlyMessage}`
    }

    return friendlyMessage
  }

  /**
   * Get error statistics for debugging
   */
  getErrorStatistics(): {
    totalErrors: number
    errorsBySeverity: Record<string, number>
    recentErrors: ErrorDetails[]
    commonErrors: Array<{ code: string; count: number }>
  } {
    const errorsBySeverity = this.errorLog.reduce(
      (acc, error) => {
        acc[error.severity] = (acc[error.severity] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    const recentErrors = this.errorLog.slice(0, 10)

    const errorCounts = this.errorLog.reduce(
      (acc, error) => {
        acc[error.code] = (acc[error.code] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    const commonErrors = Object.entries(errorCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([code, count]) => ({ code, count }))

    return {
      totalErrors: this.errorLog.length,
      errorsBySeverity,
      recentErrors,
      commonErrors
    }
  }

  /**
   * Clear error log
   */
  clearErrorLog(): void {
    this.errorLog = []
  }

  /**
   * Export error log for debugging
   */
  exportErrorLog(): string {
    return JSON.stringify(
      {
        errors: this.errorLog,
        statistics: this.getErrorStatistics(),
        exportDate: new Date().toISOString()
      },
      null,
      2
    )
  }

  // Helper methods
  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  private showDataCleanupDialog(): void {
    // Implement data cleanup dialog
    console.log("Show data cleanup dialog")
  }

  private triggerDataExport(): void {
    // Implement data export
    console.log("Trigger data export")
  }

  private retryLastOperation(): void {
    // Implement retry logic
    console.log("Retry last operation")
  }

  private retryNetworkRequest(endpoint?: string, retryCount = 0): void {
    // Implement network retry logic
    console.log("Retry network request", { endpoint, retryCount })
  }

  private openIssueReporter(): void {
    // Open issue reporting interface
    const issueUrl = "https://github.com/your-repo/issues/new"
    window.open(issueUrl, "_blank")
  }

  private showManualFillGuide(): void {
    // Show manual fill instructions
    console.log("Show manual fill guide")
  }
}

/**
 * React Error Boundary component
 */
export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  private errorManager = EnhancedErrorManager.getInstance()

  constructor(props: React.PropsWithChildren<{}>) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      recoverable: false
    }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      recoverable:
        error.name !== "ChunkLoadError" && error.name !== "SecurityError"
    }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    this.errorManager.logError(error, { errorInfo }, "critical")

    this.setState({
      errorInfo
    })
  }

  handleRecovery = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      recoverable: false
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-content">
            <h2>Something went wrong</h2>
            <p>
              {this.errorManager.createUserFriendlyMessage(
                this.state.error!,
                "Application Error"
              )}
            </p>
            {this.state.recoverable && (
              <button onClick={this.handleRecovery} className="btn btn-primary">
                Try Again
              </button>
            )}
            <details className="error-details">
              <summary>Technical Details</summary>
              <pre>{this.state.error?.stack}</pre>
            </details>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Export singleton instance
export const enhancedErrorManager = EnhancedErrorManager.getInstance()
