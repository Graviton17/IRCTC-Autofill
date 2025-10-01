import { useCallback, useMemo, useState } from "react"

import type { JourneyDetails, Passenger, Profile } from "../types"
import {
  errorHandler,
  ErrorSeverity,
  ErrorType,
  ValidationUtils
} from "../utils/errorHandling"
import type { AppError } from "../utils/errorHandling"

interface ValidationResult {
  isValid: boolean
  errors: AppError[]
  warnings: AppError[]
  fieldErrors: Record<string, AppError[]>
}

interface UseValidationOptions {
  validateOnChange?: boolean
  showFeedback?: boolean
  debounceMs?: number
}

/**
 * Enhanced validation hook with comprehensive error handling
 */
export function useValidation(options: UseValidationOptions = {}) {
  const {
    validateOnChange = true,
    showFeedback = true,
    debounceMs = 300
  } = options

  const [validationState, setValidationState] = useState<{
    errors: AppError[]
    warnings: AppError[]
    isValidating: boolean
    lastValidated?: Date
  }>({
    errors: [],
    warnings: [],
    isValidating: false
  })

  // Debounced validation timer
  const [validationTimer, setValidationTimer] = useState<number | null>(null)

  /**
   * Clear all validation errors
   */
  const clearValidation = useCallback(() => {
    setValidationState({
      errors: [],
      warnings: [],
      isValidating: false
    })
  }, [])

  /**
   * Clear validation errors for specific field
   */
  const clearFieldValidation = useCallback((fieldName: string) => {
    setValidationState((prev) => ({
      ...prev,
      errors: prev.errors.filter((error) => error.field !== fieldName),
      warnings: prev.warnings.filter((warning) => warning.field !== fieldName)
    }))
  }, [])

  /**
   * Validate journey details
   */
  const validateJourney = useCallback(
    (journey: Partial<JourneyDetails>): ValidationResult => {
      const errors = ValidationUtils.validateJourney(journey, {
        component: "ValidationHook",
        function: "validateJourney"
      })

      const validationErrors = errors.filter(
        (error) =>
          error.severity === ErrorSeverity.HIGH ||
          error.severity === ErrorSeverity.CRITICAL
      )
      const warnings = errors.filter(
        (error) =>
          error.severity === ErrorSeverity.MEDIUM ||
          error.severity === ErrorSeverity.LOW
      )

      const fieldErrors: Record<string, AppError[]> = {}
      errors.forEach((error) => {
        if (error.field) {
          if (!fieldErrors[error.field]) {
            fieldErrors[error.field] = []
          }
          fieldErrors[error.field].push(error)
        }
      })

      return {
        isValid: validationErrors.length === 0,
        errors: validationErrors,
        warnings,
        fieldErrors
      }
    },
    []
  )

  /**
   * Validate passenger details
   */
  const validatePassenger = useCallback(
    (passenger: Passenger, index: number): ValidationResult => {
      const errors = ValidationUtils.validatePassenger(passenger, index, {
        component: "ValidationHook",
        function: "validatePassenger"
      })

      const validationErrors = errors.filter(
        (error) =>
          error.severity === ErrorSeverity.HIGH ||
          error.severity === ErrorSeverity.CRITICAL
      )
      const warnings = errors.filter(
        (error) =>
          error.severity === ErrorSeverity.MEDIUM ||
          error.severity === ErrorSeverity.LOW
      )

      const fieldErrors: Record<string, AppError[]> = {}
      errors.forEach((error) => {
        if (error.field) {
          if (!fieldErrors[error.field]) {
            fieldErrors[error.field] = []
          }
          fieldErrors[error.field].push(error)
        }
      })

      return {
        isValid: validationErrors.length === 0,
        errors: validationErrors,
        warnings,
        fieldErrors
      }
    },
    []
  )

  /**
   * Validate complete profile
   */
  const validateProfile = useCallback(
    (profile: Partial<Profile>): ValidationResult => {
      const errors = ValidationUtils.validateProfile(profile, {
        component: "ValidationHook",
        function: "validateProfile"
      })

      const validationErrors = errors.filter(
        (error) =>
          error.severity === ErrorSeverity.HIGH ||
          error.severity === ErrorSeverity.CRITICAL
      )
      const warnings = errors.filter(
        (error) =>
          error.severity === ErrorSeverity.MEDIUM ||
          error.severity === ErrorSeverity.LOW
      )

      const fieldErrors: Record<string, AppError[]> = {}
      errors.forEach((error) => {
        if (error.field) {
          if (!fieldErrors[error.field]) {
            fieldErrors[error.field] = []
          }
          fieldErrors[error.field].push(error)
        }
      })

      // Update internal state
      setValidationState({
        errors: validationErrors,
        warnings,
        isValidating: false,
        lastValidated: new Date()
      })

      return {
        isValid: validationErrors.length === 0,
        errors: validationErrors,
        warnings,
        fieldErrors
      }
    },
    []
  )

  /**
   * Validate with debouncing
   */
  const validateWithDebounce = useCallback(
    (validateFn: () => ValidationResult, immediate: boolean = false) => {
      if (validationTimer) {
        clearTimeout(validationTimer)
      }

      if (immediate) {
        const result = validateFn()
        setValidationState({
          errors: result.errors,
          warnings: result.warnings,
          isValidating: false,
          lastValidated: new Date()
        })
        return result
      }

      setValidationState((prev) => ({ ...prev, isValidating: true }))

      const timer = setTimeout(() => {
        const result = validateFn()
        setValidationState({
          errors: result.errors,
          warnings: result.warnings,
          isValidating: false,
          lastValidated: new Date()
        })
      }, debounceMs) as unknown as number

      setValidationTimer(timer)
    },
    [validationTimer, debounceMs]
  )

  /**
   * Validate single field
   */
  const validateField = useCallback(
    (
      value: any,
      fieldName: string,
      validatorFn: (value: any) => AppError[]
    ) => {
      try {
        const errors = validatorFn(value)

        // Update field-specific errors
        setValidationState((prev) => {
          const otherErrors = prev.errors.filter(
            (error) => error.field !== fieldName
          )
          const otherWarnings = prev.warnings.filter(
            (warning) => warning.field !== fieldName
          )

          const fieldErrors = errors.filter(
            (error) =>
              error.severity === ErrorSeverity.HIGH ||
              error.severity === ErrorSeverity.CRITICAL
          )
          const fieldWarnings = errors.filter(
            (error) =>
              error.severity === ErrorSeverity.MEDIUM ||
              error.severity === ErrorSeverity.LOW
          )

          return {
            ...prev,
            errors: [...otherErrors, ...fieldErrors],
            warnings: [...otherWarnings, ...fieldWarnings],
            lastValidated: new Date()
          }
        })

        return {
          isValid:
            errors.filter(
              (error) =>
                error.severity === ErrorSeverity.HIGH ||
                error.severity === ErrorSeverity.CRITICAL
            ).length === 0,
          errors: errors.filter(
            (error) =>
              error.severity === ErrorSeverity.HIGH ||
              error.severity === ErrorSeverity.CRITICAL
          ),
          warnings: errors.filter(
            (error) =>
              error.severity === ErrorSeverity.MEDIUM ||
              error.severity === ErrorSeverity.LOW
          ),
          fieldErrors: { [fieldName]: errors }
        }
      } catch (error) {
        const appError = errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Field validation failed",
          error instanceof Error ? error.message : String(error),
          {
            component: "ValidationHook",
            function: "validateField"
          },
          fieldName
        )

        return {
          isValid: false,
          errors: [appError],
          warnings: [],
          fieldErrors: { [fieldName]: [appError] }
        }
      }
    },
    []
  )

  /**
   * Get validation errors for specific field
   */
  const getFieldErrors = useCallback(
    (fieldName: string): AppError[] => {
      return validationState.errors.filter((error) => error.field === fieldName)
    },
    [validationState.errors]
  )

  /**
   * Get validation warnings for specific field
   */
  const getFieldWarnings = useCallback(
    (fieldName: string): AppError[] => {
      return validationState.warnings.filter(
        (warning) => warning.field === fieldName
      )
    },
    [validationState.warnings]
  )

  /**
   * Check if field has errors
   */
  const hasFieldError = useCallback(
    (fieldName: string): boolean => {
      return getFieldErrors(fieldName).length > 0
    },
    [getFieldErrors]
  )

  /**
   * Get first error message for field
   */
  const getFieldErrorMessage = useCallback(
    (fieldName: string): string | undefined => {
      const errors = getFieldErrors(fieldName)
      return errors.length > 0 ? errors[0].userMessage : undefined
    },
    [getFieldErrors]
  )

  // Computed properties
  const hasErrors = useMemo(
    () => validationState.errors.length > 0,
    [validationState.errors]
  )
  const hasWarnings = useMemo(
    () => validationState.warnings.length > 0,
    [validationState.warnings]
  )
  const isValid = useMemo(() => !hasErrors, [hasErrors])

  // Cleanup timer on unmount
  useState(() => {
    return () => {
      if (validationTimer) {
        clearTimeout(validationTimer)
      }
    }
  })

  return {
    // Validation functions
    validateJourney,
    validatePassenger,
    validateProfile,
    validateField,
    validateWithDebounce,

    // State management
    clearValidation,
    clearFieldValidation,

    // Field-specific helpers
    getFieldErrors,
    getFieldWarnings,
    hasFieldError,
    getFieldErrorMessage,

    // State
    errors: validationState.errors,
    warnings: validationState.warnings,
    isValidating: validationState.isValidating,
    lastValidated: validationState.lastValidated,

    // Computed properties
    hasErrors,
    hasWarnings,
    isValid
  }
}

/**
 * Specific field validators
 */
export const fieldValidators = {
  /**
   * Validate station code
   */
  stationCode: (value: string): AppError[] => {
    const errors: AppError[] = []

    if (!value?.trim()) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Station is required",
          "Please select a station"
        )
      )
    } else if (!/^[A-Z]{2,5}$/.test(value)) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Invalid station code format",
          "Station code should be 2-5 uppercase letters"
        )
      )
    }

    return errors
  },

  /**
   * Validate date
   */
  date: (value: string, isRequired: boolean = true): AppError[] => {
    const errors: AppError[] = []

    if (!value && isRequired) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Date is required",
          "Please select a date"
        )
      )
      return errors
    }

    if (value) {
      const date = new Date(value)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (isNaN(date.getTime())) {
        errors.push(
          errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.HIGH,
            "Invalid date format",
            "Please enter a valid date"
          )
        )
      } else if (date < today) {
        errors.push(
          errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.HIGH,
            "Date cannot be in the past",
            "Please select a future date"
          )
        )
      }
    }

    return errors
  },

  /**
   * Validate name
   */
  name: (value: string): AppError[] => {
    const errors: AppError[] = []

    if (!value?.trim()) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Name is required",
          "Please enter a name"
        )
      )
    } else {
      const name = value.trim()

      if (name.length < 2) {
        errors.push(
          errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            "Name is too short",
            "Name must be at least 2 characters long"
          )
        )
      }

      if (!/^[A-Za-z\s]+$/.test(name)) {
        errors.push(
          errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            "Name contains invalid characters",
            "Name should only contain letters and spaces"
          )
        )
      }

      if (name.length > 50) {
        errors.push(
          errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.MEDIUM,
            "Name is too long",
            "Name must be less than 50 characters"
          )
        )
      }
    }

    return errors
  },

  /**
   * Validate age
   */
  age: (value: string | number): AppError[] => {
    const errors: AppError[] = []

    if (!value) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Age is required",
          "Please enter an age"
        )
      )
    } else {
      const age = Number(value)

      if (isNaN(age) || age < 1 || age > 120) {
        errors.push(
          errorHandler.handleError(
            ErrorType.VALIDATION,
            ErrorSeverity.HIGH,
            "Invalid age",
            "Age must be between 1 and 120"
          )
        )
      }
    }

    return errors
  },

  /**
   * Validate phone number
   */
  phoneNumber: (value: string, isRequired: boolean = false): AppError[] => {
    const errors: AppError[] = []

    if (!value && isRequired) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Phone number is required",
          "Please enter a phone number"
        )
      )
    } else if (value && !/^[6-9]\d{9}$/.test(value)) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Invalid phone number format",
          "Phone number should be 10 digits starting with 6-9"
        )
      )
    }

    return errors
  },

  /**
   * Validate email
   */
  email: (value: string, isRequired: boolean = false): AppError[] => {
    const errors: AppError[] = []

    if (!value && isRequired) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.HIGH,
          "Email is required",
          "Please enter an email address"
        )
      )
    } else if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.push(
        errorHandler.handleError(
          ErrorType.VALIDATION,
          ErrorSeverity.MEDIUM,
          "Invalid email format",
          "Please enter a valid email address"
        )
      )
    }

    return errors
  }
}

export default useValidation
