import React from "react"

import {
  errorHandler,
  ErrorSeverity,
  ErrorType,
  feedbackManager
} from "../../utils/errorHandling"

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
  errorInfo?: React.ErrorInfo
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{
    error?: Error
    errorInfo?: React.ErrorInfo
    retry: () => void
  }>
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
}

/**
 * Enhanced Error Boundary with comprehensive error handling
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  private retryCount = 0
  private maxRetries = 3

  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Handle the error with our centralized system
    const appError = errorHandler.handleError(
      ErrorType.UNKNOWN,
      ErrorSeverity.CRITICAL,
      `React Error Boundary: ${error.message}`,
      `${error.stack}\n\nComponent Stack: ${errorInfo.componentStack}`,
      {
        component: "ErrorBoundary",
        function: "componentDidCatch"
      }
    )

    // Store error details in state
    this.setState({
      error,
      errorInfo
    })

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo)

    // Show user feedback for critical errors
    feedbackManager.showError(appError, 8000)

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("Error Boundary caught an error:", error, errorInfo)
    }
  }

  handleRetry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++
      this.setState({ hasError: false, error: undefined, errorInfo: undefined })
      feedbackManager.showInfo(
        `Retrying... (${this.retryCount}/${this.maxRetries})`
      )
    } else {
      feedbackManager.showError({
        id: "max_retries",
        type: ErrorType.UNKNOWN,
        severity: ErrorSeverity.HIGH,
        message: "Maximum retry attempts reached",
        userMessage: "Too many errors occurred. Please refresh the page.",
        timestamp: new Date(),
        recoverable: false,
        retryable: false
      })
    }
  }

  handleReset = () => {
    this.retryCount = 0
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback
        return (
          <FallbackComponent
            error={this.state.error}
            errorInfo={this.state.errorInfo}
            retry={this.handleRetry}
          />
        )
      }

      // Default error UI
      return (
        <DefaultErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          retry={this.handleRetry}
          reset={this.handleReset}
          canRetry={this.retryCount < this.maxRetries}
        />
      )
    }

    return this.props.children
  }
}

/**
 * Default error fallback component
 */
interface DefaultErrorFallbackProps {
  error?: Error
  errorInfo?: React.ErrorInfo
  retry: () => void
  reset: () => void
  canRetry: boolean
}

const DefaultErrorFallback: React.FC<DefaultErrorFallbackProps> = ({
  error,
  retry,
  reset,
  canRetry
}) => {
  return (
    <div className="min-h-[200px] flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="mb-4">
          <svg
            className="w-16 h-16 text-red-500 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Something went wrong
        </h3>

        <p className="text-gray-600 mb-4">
          We encountered an unexpected error. Please try again or refresh the
          page.
        </p>

        {process.env.NODE_ENV === "development" && error && (
          <details className="mb-4 text-left">
            <summary className="text-sm text-gray-500 cursor-pointer mb-2">
              Error Details (Development)
            </summary>
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto max-h-32">
              {error.message}
              {error.stack && `\n${error.stack}`}
            </pre>
          </details>
        )}

        <div className="space-x-3">
          {canRetry && (
            <button
              onClick={retry}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
              Try Again
            </button>
          )}

          <button
            onClick={reset}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors">
            Reset
          </button>

          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors">
            Refresh Page
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * Hook for using error boundary functionality
 */
export const useErrorBoundary = () => {
  const [error, setError] = React.useState<Error | null>(null)

  const resetError = React.useCallback(() => {
    setError(null)
  }, [])

  const captureError = React.useCallback((error: Error | string) => {
    const errorObj = typeof error === "string" ? new Error(error) : error
    setError(errorObj)
  }, [])

  React.useEffect(() => {
    if (error) {
      throw error
    }
  }, [error])

  return { captureError, resetError }
}

/**
 * Higher-order component for adding error boundary
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Partial<ErrorBoundaryProps>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  )

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`

  return WrappedComponent
}

export default ErrorBoundary
