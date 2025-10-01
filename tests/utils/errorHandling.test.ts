/**
 * Tests for error handling utilities
 */

import {
  ErrorHandler,
  ErrorSeverity,
  ErrorType,
  FeedbackManager,
  ValidationUtils
} from "../../utils/errorHandling"
import type { AppError } from "../../utils/errorHandling"

describe("ErrorHandler", () => {
  let errorHandler: ErrorHandler

  beforeEach(() => {
    errorHandler = ErrorHandler.getInstance()
    errorHandler.clearErrors()
  })

  describe("getInstance", () => {
    it("should return singleton instance", () => {
      const instance1 = ErrorHandler.getInstance()
      const instance2 = ErrorHandler.getInstance()
      expect(instance1).toBe(instance2)
    })
  })

  describe("handleError", () => {
    it("should create and store error correctly", () => {
      const error = errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Test error message",
        "Test error details"
      )

      expect(error).toMatchObject({
        type: ErrorType.VALIDATION,
        severity: ErrorSeverity.HIGH,
        message: "Test error message",
        details: "Test error details",
        recoverable: true,
        retryable: false
      })

      expect(error.id).toBeDefined()
      expect(error.timestamp).toBeInstanceOf(Date)
      expect(error.userMessage).toBe("Please check your input and try again.")
    })

    it("should determine recoverability correctly", () => {
      const criticalError = errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.CRITICAL,
        "Critical error"
      )
      expect(criticalError.recoverable).toBe(false)

      const validationError = errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Validation error"
      )
      expect(validationError.recoverable).toBe(true)
    })

    it("should determine retryability correctly", () => {
      const networkError = errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        "Network error"
      )
      expect(networkError.retryable).toBe(true)

      const validationError = errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Validation error"
      )
      expect(validationError.retryable).toBe(false)
    })

    it("should store errors in correct order", () => {
      const error1 = errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.LOW,
        "Error 1"
      )
      const error2 = errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.HIGH,
        "Error 2"
      )

      const errors = errorHandler.getErrors()
      expect(errors[0]).toBe(error2) // Most recent first
      expect(errors[1]).toBe(error1)
    })
  })

  describe("getErrorsByType", () => {
    it("should filter errors by type", () => {
      errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Validation error"
      )
      errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        "Network error"
      )
      errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.LOW,
        "Another validation error"
      )

      const validationErrors = errorHandler.getErrorsByType(
        ErrorType.VALIDATION
      )
      expect(validationErrors).toHaveLength(2)
      expect(
        validationErrors.every((error) => error.type === ErrorType.VALIDATION)
      ).toBe(true)
    })
  })

  describe("getErrorsBySeverity", () => {
    it("should filter errors by severity", () => {
      errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "High severity error"
      )
      errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        "Medium severity error"
      )
      errorHandler.handleError(
        ErrorType.AUTOFILL,
        ErrorSeverity.HIGH,
        "Another high severity error"
      )

      const highSeverityErrors = errorHandler.getErrorsBySeverity(
        ErrorSeverity.HIGH
      )
      expect(highSeverityErrors).toHaveLength(2)
      expect(
        highSeverityErrors.every(
          (error) => error.severity === ErrorSeverity.HIGH
        )
      ).toBe(true)
    })
  })

  describe("clearErrors", () => {
    it("should clear all errors", () => {
      errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Error 1"
      )
      errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        "Error 2"
      )

      expect(errorHandler.getErrors()).toHaveLength(2)

      errorHandler.clearErrors()
      expect(errorHandler.getErrors()).toHaveLength(0)
    })
  })

  describe("clearErrorsByType", () => {
    it("should clear errors of specific type only", () => {
      errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Validation error"
      )
      errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        "Network error"
      )

      expect(errorHandler.getErrors()).toHaveLength(2)

      errorHandler.clearErrorsByType(ErrorType.VALIDATION)
      const remainingErrors = errorHandler.getErrors()
      expect(remainingErrors).toHaveLength(1)
      expect(remainingErrors[0].type).toBe(ErrorType.NETWORK)
    })
  })

  describe("onError callback", () => {
    it("should notify subscribers when error occurs", () => {
      const callback = jest.fn()
      const unsubscribe = errorHandler.onError(callback)

      const error = errorHandler.handleError(
        ErrorType.VALIDATION,
        ErrorSeverity.HIGH,
        "Test error"
      )

      expect(callback).toHaveBeenCalledWith(error)

      unsubscribe()
      errorHandler.handleError(
        ErrorType.NETWORK,
        ErrorSeverity.MEDIUM,
        "Another error"
      )
      expect(callback).toHaveBeenCalledTimes(1) // Should not be called after unsubscribe
    })
  })
})

describe("ValidationUtils", () => {
  describe("validateJourney", () => {
    it("should return no errors for valid journey", () => {
      const validJourney = {
        from: { code: "NDLS", name: "New Delhi" },
        to: { code: "BCT", name: "Mumbai Central" },
        departureDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        journeyClass: "SL"
      }

      const errors = ValidationUtils.validateJourney(validJourney)
      expect(errors).toHaveLength(0)
    })

    it("should validate required from station", () => {
      const invalidJourney = {
        to: { code: "BCT", name: "Mumbai Central" },
        departureDate: new Date(Date.now() + 86400000).toISOString()
      }

      const errors = ValidationUtils.validateJourney(invalidJourney)
      const fromError = errors.find((error) => error.field === "from")
      expect(fromError).toBeDefined()
      expect(fromError?.message).toBe("From station is required")
    })

    it("should validate required to station", () => {
      const invalidJourney = {
        from: { code: "NDLS", name: "New Delhi" },
        departureDate: new Date(Date.now() + 86400000).toISOString()
      }

      const errors = ValidationUtils.validateJourney(invalidJourney)
      const toError = errors.find((error) => error.field === "to")
      expect(toError).toBeDefined()
      expect(toError?.message).toBe("To station is required")
    })

    it("should prevent same from and to stations", () => {
      const invalidJourney = {
        from: { code: "NDLS", name: "New Delhi" },
        to: { code: "NDLS", name: "New Delhi" },
        departureDate: new Date(Date.now() + 86400000).toISOString()
      }

      const errors = ValidationUtils.validateJourney(invalidJourney)
      const sameStationError = errors.find((error) =>
        error.message.includes("same")
      )
      expect(sameStationError).toBeDefined()
    })

    it("should validate departure date is not in past", () => {
      const invalidJourney = {
        from: { code: "NDLS", name: "New Delhi" },
        to: { code: "BCT", name: "Mumbai Central" },
        departureDate: new Date(Date.now() - 86400000).toISOString() // Yesterday
      }

      const errors = ValidationUtils.validateJourney(invalidJourney)
      const dateError = errors.find((error) => error.field === "departureDate")
      expect(dateError).toBeDefined()
      expect(dateError?.message).toBe("Departure date cannot be in the past")
    })

    it("should validate return date is after departure date", () => {
      const departureDate = new Date(Date.now() + 86400000).toISOString()
      const returnDate = new Date(Date.now() + 43200000).toISOString() // Earlier than departure

      const invalidJourney = {
        from: { code: "NDLS", name: "New Delhi" },
        to: { code: "BCT", name: "Mumbai Central" },
        departureDate,
        returnDate
      }

      const errors = ValidationUtils.validateJourney(invalidJourney)
      const returnDateError = errors.find(
        (error) => error.field === "returnDate"
      )
      expect(returnDateError).toBeDefined()
      expect(returnDateError?.message).toBe(
        "Return date must be after departure date"
      )
    })
  })

  describe("validatePassenger", () => {
    it("should return no errors for valid passenger", () => {
      const validPassenger = {
        name: "John Doe",
        age: 30,
        gender: "M",
        berth: "NO_PREFERENCE",
        nationality: "IN"
      }

      const errors = ValidationUtils.validatePassenger(validPassenger, 0)
      expect(errors).toHaveLength(0)
    })

    it("should validate required name", () => {
      const invalidPassenger = {
        age: 30,
        gender: "M"
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const nameError = errors.find(
        (error) => error.field === "passenger[0].name"
      )
      expect(nameError).toBeDefined()
      expect(nameError?.message).toBe("Passenger 1 name is required")
    })

    it("should validate name format", () => {
      const invalidPassenger = {
        name: "John123",
        age: 30,
        gender: "M"
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const nameError = errors.find(
        (error) => error.field === "passenger[0].name"
      )
      expect(nameError).toBeDefined()
      expect(nameError?.message).toBe(
        "Passenger 1 name contains invalid characters"
      )
    })

    it("should validate required age", () => {
      const invalidPassenger = {
        name: "John Doe",
        gender: "M"
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const ageError = errors.find(
        (error) => error.field === "passenger[0].age"
      )
      expect(ageError).toBeDefined()
      expect(ageError?.message).toBe("Passenger 1 age is required")
    })

    it("should validate age range", () => {
      const invalidPassenger = {
        name: "John Doe",
        age: 150,
        gender: "M"
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const ageError = errors.find(
        (error) => error.field === "passenger[0].age"
      )
      expect(ageError).toBeDefined()
      expect(ageError?.message).toBe("Passenger 1 age is invalid")
    })

    it("should validate required gender", () => {
      const invalidPassenger = {
        name: "John Doe",
        age: 30
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const genderError = errors.find(
        (error) => error.field === "passenger[0].gender"
      )
      expect(genderError).toBeDefined()
      expect(genderError?.message).toBe("Passenger 1 gender is required")
    })

    it("should validate phone number format", () => {
      const invalidPassenger = {
        name: "John Doe",
        age: 30,
        gender: "M",
        phoneNumber: "123456789" // Invalid format
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const phoneError = errors.find(
        (error) => error.field === "passenger[0].phoneNumber"
      )
      expect(phoneError).toBeDefined()
      expect(phoneError?.message).toBe("Invalid mobile number format")
    })

    it("should validate email format", () => {
      const invalidPassenger = {
        name: "John Doe",
        age: 30,
        gender: "M",
        email: "invalid-email"
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const emailError = errors.find(
        (error) => error.field === "passenger[0].email"
      )
      expect(emailError).toBeDefined()
      expect(emailError?.message).toBe("Invalid email format")
    })

    it("should prevent berth preference for children under 5", () => {
      const invalidPassenger = {
        name: "Child Doe",
        age: 3,
        gender: "M",
        berth: "LB" // Lower berth
      }

      const errors = ValidationUtils.validatePassenger(invalidPassenger, 0)
      const berthError = errors.find(
        (error) => error.field === "passenger[0].berth"
      )
      expect(berthError).toBeDefined()
      expect(berthError?.message).toBe(
        "Passenger 1: Children under 5 cannot have berth preferences"
      )
    })
  })
})

describe("FeedbackManager", () => {
  let feedbackManager: FeedbackManager

  beforeEach(() => {
    feedbackManager = FeedbackManager.getInstance()
    document.body.innerHTML = ""
  })

  afterEach(() => {
    feedbackManager.clearAll()
  })

  describe("getInstance", () => {
    it("should return singleton instance", () => {
      const instance1 = FeedbackManager.getInstance()
      const instance2 = FeedbackManager.getInstance()
      expect(instance1).toBe(instance2)
    })
  })

  describe("showError", () => {
    it("should create error notification element", () => {
      const error: AppError = {
        id: "test-error",
        type: ErrorType.VALIDATION,
        severity: ErrorSeverity.HIGH,
        message: "Test error",
        userMessage: "Test user message",
        timestamp: new Date(),
        recoverable: true,
        retryable: false
      }

      feedbackManager.showError(error, 1000)

      const notification = document.querySelector(".feedback-notification")
      expect(notification).toBeInTheDocument()
      expect(notification).toHaveClass("feedback-error")
      expect(notification).toHaveTextContent("Test user message")
    })
  })

  describe("showSuccess", () => {
    it("should create success notification element", () => {
      feedbackManager.showSuccess("Success message", 1000)

      const notification = document.querySelector(".feedback-notification")
      expect(notification).toBeInTheDocument()
      expect(notification).toHaveClass("feedback-success")
      expect(notification).toHaveTextContent("Success message")
    })
  })

  describe("showWarning", () => {
    it("should create warning notification element", () => {
      feedbackManager.showWarning("Warning message", 1000)

      const notification = document.querySelector(".feedback-notification")
      expect(notification).toBeInTheDocument()
      expect(notification).toHaveClass("feedback-warning")
      expect(notification).toHaveTextContent("Warning message")
    })
  })

  describe("showInfo", () => {
    it("should create info notification element", () => {
      feedbackManager.showInfo("Info message", 1000)

      const notification = document.querySelector(".feedback-notification")
      expect(notification).toBeInTheDocument()
      expect(notification).toHaveClass("feedback-info")
      expect(notification).toHaveTextContent("Info message")
    })
  })

  describe("clearAll", () => {
    it("should remove all notifications", () => {
      feedbackManager.showSuccess("Success 1", 5000)
      feedbackManager.showError(
        {
          id: "test-error",
          type: ErrorType.VALIDATION,
          severity: ErrorSeverity.HIGH,
          message: "Test error",
          userMessage: "Error message",
          timestamp: new Date(),
          recoverable: true,
          retryable: false
        },
        5000
      )

      expect(document.querySelectorAll(".feedback-notification")).toHaveLength(
        2
      )

      feedbackManager.clearAll()

      // Should be removed after animation
      setTimeout(() => {
        expect(
          document.querySelectorAll(".feedback-notification")
        ).toHaveLength(0)
      }, 400)
    })
  })
})
