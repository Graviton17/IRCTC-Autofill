import type {
  FormErrors,
  JourneyDetails,
  Passenger,
  Profile,
  Station,
  ValidationError
} from "../types"
import { VALIDATION_RULES } from "../types"
import { VALIDATION_MESSAGES } from "../types/constants"

/**
 * Validation utility functions
 */

/**
 * Validate passenger data
 */
export function validatePassenger(
  passenger: Partial<Passenger>
): ValidationError[] {
  const errors: ValidationError[] = []

  // Name validation
  if (!passenger.name?.trim()) {
    errors.push({
      field: "name",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  } else {
    const name = passenger.name.trim()
    if (name.length < VALIDATION_RULES.passenger.name.minLength) {
      errors.push({
        field: "name",
        message: VALIDATION_MESSAGES.MIN_LENGTH(
          VALIDATION_RULES.passenger.name.minLength
        ),
        code: "MIN_LENGTH"
      })
    }
    if (name.length > VALIDATION_RULES.passenger.name.maxLength) {
      errors.push({
        field: "name",
        message: VALIDATION_MESSAGES.MAX_LENGTH(
          VALIDATION_RULES.passenger.name.maxLength
        ),
        code: "MAX_LENGTH"
      })
    }
    if (!VALIDATION_RULES.passenger.name.pattern.test(name)) {
      errors.push({
        field: "name",
        message: VALIDATION_MESSAGES.INVALID_NAME,
        code: "INVALID_FORMAT"
      })
    }
  }

  // Age validation
  if (passenger.age === undefined || passenger.age === null) {
    errors.push({
      field: "age",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  } else {
    if (
      passenger.age < VALIDATION_RULES.passenger.age.min ||
      passenger.age > VALIDATION_RULES.passenger.age.max
    ) {
      errors.push({
        field: "age",
        message: VALIDATION_MESSAGES.INVALID_AGE,
        code: "INVALID_RANGE"
      })
    }
  }

  // Gender validation
  if (!passenger.gender) {
    errors.push({
      field: "gender",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  // Berth preference validation
  if (!passenger.berth) {
    errors.push({
      field: "berth",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  // Nationality validation
  if (!passenger.nationality?.trim()) {
    errors.push({
      field: "nationality",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  // Optional phone number validation
  if (
    passenger.phoneNumber &&
    !VALIDATION_RULES.passenger.phoneNumber.pattern.test(passenger.phoneNumber)
  ) {
    errors.push({
      field: "phoneNumber",
      message: VALIDATION_MESSAGES.INVALID_PHONE,
      code: "INVALID_FORMAT"
    })
  }

  // Optional email validation
  if (
    passenger.email &&
    !VALIDATION_RULES.passenger.email.pattern.test(passenger.email)
  ) {
    errors.push({
      field: "email",
      message: VALIDATION_MESSAGES.INVALID_EMAIL,
      code: "INVALID_FORMAT"
    })
  }

  return errors
}

/**
 * Validate journey details
 */
export function validateJourneyDetails(
  journey: Partial<JourneyDetails>
): ValidationError[] {
  const errors: ValidationError[] = []

  // From station validation
  if (!journey.from?.code) {
    errors.push({
      field: "from",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  // To station validation
  if (!journey.to?.code) {
    errors.push({
      field: "to",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  // Check if from and to stations are the same
  if (
    journey.from?.code &&
    journey.to?.code &&
    journey.from.code === journey.to.code
  ) {
    errors.push({
      field: "to",
      message: VALIDATION_MESSAGES.SAME_STATION_ERROR,
      code: "SAME_STATION"
    })
  }

  // Departure date validation
  if (!journey.departureDate) {
    errors.push({
      field: "departureDate",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  } else {
    const departureDate = new Date(journey.departureDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (departureDate < today) {
      errors.push({
        field: "departureDate",
        message: VALIDATION_MESSAGES.FUTURE_DATE_REQUIRED,
        code: "INVALID_DATE"
      })
    }
  }

  // Return date validation (if return journey)
  if (journey.isReturnJourney) {
    if (!journey.returnDate) {
      errors.push({
        field: "returnDate",
        message: VALIDATION_MESSAGES.REQUIRED,
        code: "REQUIRED"
      })
    } else if (journey.departureDate) {
      const departureDate = new Date(journey.departureDate)
      const returnDate = new Date(journey.returnDate)

      if (returnDate <= departureDate) {
        errors.push({
          field: "returnDate",
          message: "Return date must be after departure date",
          code: "INVALID_DATE"
        })
      }
    }
  }

  // Journey class validation
  if (!journey.journeyClass) {
    errors.push({
      field: "journeyClass",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  // Quota validation
  if (!journey.quota) {
    errors.push({
      field: "quota",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  }

  return errors
}

/**
 * Validate profile data
 */
export function validateProfile(
  profile: Partial<Profile>,
  existingProfiles: Profile[] = []
): ValidationError[] {
  const errors: ValidationError[] = []

  // Profile name validation
  if (!profile.name?.trim()) {
    errors.push({
      field: "name",
      message: VALIDATION_MESSAGES.REQUIRED,
      code: "REQUIRED"
    })
  } else {
    const name = profile.name.trim()
    if (name.length < VALIDATION_RULES.profile.name.minLength) {
      errors.push({
        field: "name",
        message: VALIDATION_MESSAGES.MIN_LENGTH(
          VALIDATION_RULES.profile.name.minLength
        ),
        code: "MIN_LENGTH"
      })
    }
    if (name.length > VALIDATION_RULES.profile.name.maxLength) {
      errors.push({
        field: "name",
        message: VALIDATION_MESSAGES.MAX_LENGTH(
          VALIDATION_RULES.profile.name.maxLength
        ),
        code: "MAX_LENGTH"
      })
    }

    // Check for duplicate names
    const isDuplicate = existingProfiles.some(
      (p) => p.id !== profile.id && p.name.toLowerCase() === name.toLowerCase()
    )
    if (isDuplicate) {
      errors.push({
        field: "name",
        message: VALIDATION_MESSAGES.DUPLICATE_PROFILE_NAME,
        code: "DUPLICATE"
      })
    }
  }

  // Validate journey details
  if (profile.journey) {
    const journeyErrors = validateJourneyDetails(profile.journey)
    errors.push(
      ...journeyErrors.map((error) => ({
        ...error,
        field: `journey.${error.field}`
      }))
    )
  }

  // Validate passengers
  if (profile.passengers && profile.passengers.length > 0) {
    profile.passengers.forEach((passenger, index) => {
      const passengerErrors = validatePassenger(passenger)
      errors.push(
        ...passengerErrors.map((error) => ({
          ...error,
          field: `passengers.${index}.${error.field}`
        }))
      )
    })

    // At least one passenger required
    if (profile.passengers.length === 0) {
      errors.push({
        field: "passengers",
        message: "At least one passenger is required",
        code: "REQUIRED"
      })
    }

    // Check for primary passenger
    const primaryPassengers = profile.passengers.filter(
      (p) => p.isPrimaryPassenger
    )
    if (primaryPassengers.length === 0) {
      errors.push({
        field: "passengers",
        message: "One passenger must be marked as primary",
        code: "NO_PRIMARY"
      })
    } else if (primaryPassengers.length > 1) {
      errors.push({
        field: "passengers",
        message: "Only one passenger can be marked as primary",
        code: "MULTIPLE_PRIMARY"
      })
    }
  }

  return errors
}

/**
 * Validate station code
 */
export function validateStationCode(code: string): boolean {
  return /^[A-Z]{2,5}$/.test(code)
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  return VALIDATION_RULES.passenger.email.pattern.test(email)
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(phone: string): boolean {
  return VALIDATION_RULES.passenger.phoneNumber.pattern.test(phone)
}

/**
 * Validate date is in future
 */
export function validateFutureDate(dateString: string): boolean {
  const date = new Date(dateString)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date >= today
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(errors: ValidationError[]): FormErrors {
  const formErrors: FormErrors = {}

  errors.forEach((error) => {
    const fieldParts = error.field.split(".")

    if (fieldParts[0] === "journey") {
      if (!formErrors.journey) formErrors.journey = []
      formErrors.journey.push({
        ...error,
        field: fieldParts[1] || error.field
      })
    } else if (fieldParts[0] === "passengers") {
      const passengerIndex = parseInt(fieldParts[1])
      if (!formErrors.passengers) formErrors.passengers = {}
      if (!formErrors.passengers[passengerIndex])
        formErrors.passengers[passengerIndex] = []
      formErrors.passengers[passengerIndex].push({
        ...error,
        field: fieldParts[2] || error.field
      })
    } else {
      if (!formErrors.profile) formErrors.profile = []
      formErrors.profile.push(error)
    }
  })

  return formErrors
}

/**
 * Check if there are any validation errors
 */
export function hasValidationErrors(errors: FormErrors): boolean {
  return !!(
    (errors.journey && errors.journey.length > 0) ||
    (errors.passengers && Object.keys(errors.passengers).length > 0) ||
    (errors.profile && errors.profile.length > 0)
  )
}

/**
 * Get first validation error message
 */
export function getFirstErrorMessage(errors: FormErrors): string | null {
  if (errors.profile && errors.profile.length > 0) {
    return errors.profile[0].message
  }

  if (errors.journey && errors.journey.length > 0) {
    return errors.journey[0].message
  }

  if (errors.passengers) {
    const passengerIndexes = Object.keys(errors.passengers)
    if (passengerIndexes.length > 0) {
      const firstPassengerErrors =
        errors.passengers[parseInt(passengerIndexes[0])]
      if (firstPassengerErrors && firstPassengerErrors.length > 0) {
        return `Passenger ${parseInt(passengerIndexes[0]) + 1}: ${firstPassengerErrors[0].message}`
      }
    }
  }

  return null
}
