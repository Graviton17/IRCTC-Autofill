/**
 * Enhanced validation utilities with comprehensive error handling
 * Implements validation rules from master implementation plan
 */

import type {
  FormErrors,
  JourneyDetails,
  Passenger,
  Profile,
  Station,
  ValidationError,
  ValidationResult
} from "../types"
import {
  BerthPreference,
  Gender,
  IdentityType,
  QuotaType,
  TrainClass,
  VALIDATION_RULES
} from "../types"
import { VALIDATION_MESSAGES } from "../types/constants"

/**
 * Enhanced validation with comprehensive rules
 */
export class EnhancedValidator {
  private static instance: EnhancedValidator

  private constructor() {}

  static getInstance(): EnhancedValidator {
    if (!EnhancedValidator.instance) {
      EnhancedValidator.instance = new EnhancedValidator()
    }
    return EnhancedValidator.instance
  }

  /**
   * Validate station code format
   */
  validateStationCode(code: string): ValidationResult {
    const errors: string[] = []

    if (!code || typeof code !== "string") {
      errors.push("Station code is required")
      return { isValid: false, errors }
    }

    const trimmedCode = code.trim().toUpperCase()

    if (trimmedCode.length < 2 || trimmedCode.length > 5) {
      errors.push("Station code must be 2-5 characters long")
    }

    if (!/^[A-Z]+$/.test(trimmedCode)) {
      errors.push("Station code must contain only letters")
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate journey date with booking constraints
   */
  validateJourneyDate(dateString: string): ValidationResult {
    const errors: string[] = []

    if (!dateString) {
      errors.push("Journey date is required")
      return { isValid: false, errors }
    }

    const journeyDate = new Date(dateString)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const maxBookingDate = new Date()
    maxBookingDate.setDate(today.getDate() + 120) // IRCTC booking window

    if (journeyDate < today) {
      errors.push("Journey date cannot be in the past")
    }

    if (journeyDate > maxBookingDate) {
      errors.push("Journey date cannot be more than 120 days from today")
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate class-quota compatibility
   */
  validateClassQuotaCompatibility(
    trainClass: TrainClass,
    quota: QuotaType
  ): ValidationResult {
    const errors: string[] = []

    // Define quota restrictions by class
    const restrictions: Record<TrainClass, QuotaType[]> = {
      [TrainClass.SLEEPER]: [
        QuotaType.GENERAL,
        QuotaType.LADIES,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN,
        QuotaType.TATKAL
      ],
      [TrainClass.AC_3_TIER]: [
        QuotaType.GENERAL,
        QuotaType.LADIES,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN,
        QuotaType.TATKAL,
        QuotaType.PREMIUM_TATKAL
      ],
      [TrainClass.AC_2_TIER]: [
        QuotaType.GENERAL,
        QuotaType.LADIES,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN,
        QuotaType.TATKAL,
        QuotaType.PREMIUM_TATKAL
      ],
      [TrainClass.AC_1_TIER]: [
        QuotaType.GENERAL,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN,
        QuotaType.TATKAL,
        QuotaType.PREMIUM_TATKAL
      ],
      [TrainClass.AC_CHAIR_CAR]: [
        QuotaType.GENERAL,
        QuotaType.LADIES,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN,
        QuotaType.TATKAL
      ],
      [TrainClass.EXECUTIVE_CHAIR_CAR]: [
        QuotaType.GENERAL,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN,
        QuotaType.TATKAL,
        QuotaType.PREMIUM_TATKAL
      ],
      [TrainClass.SECOND_SITTING]: [
        QuotaType.GENERAL,
        QuotaType.LADIES,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN
      ],
      [TrainClass.ANUBHUTI]: [
        QuotaType.GENERAL,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN
      ],
      [TrainClass.VISTADOME_AC]: [
        QuotaType.GENERAL,
        QuotaType.SENIOR_CITIZEN,
        QuotaType.DIVYANGJAN
      ]
    }

    const allowedQuotas = restrictions[trainClass]
    if (!allowedQuotas || !allowedQuotas.includes(quota)) {
      errors.push(`${quota} quota is not available for ${trainClass} class`)
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate passenger with age-based berth restrictions
   */
  validatePassenger(
    passenger: Partial<Passenger>,
    index: number = 0
  ): ValidationResult {
    const errors: string[] = []
    const prefix = `Passenger ${index + 1}: `

    // Name validation
    if (!passenger.name || typeof passenger.name !== "string") {
      errors.push(`${prefix}Name is required`)
    } else {
      const name = passenger.name.trim()
      if (name.length < VALIDATION_RULES.passenger.name.minLength) {
        errors.push(
          `${prefix}Name must be at least ${VALIDATION_RULES.passenger.name.minLength} characters`
        )
      }
      if (name.length > VALIDATION_RULES.passenger.name.maxLength) {
        errors.push(
          `${prefix}Name must be no more than ${VALIDATION_RULES.passenger.name.maxLength} characters`
        )
      }
      if (!VALIDATION_RULES.passenger.name.pattern.test(name)) {
        errors.push(`${prefix}Name must contain only letters and spaces`)
      }
    }

    // Age validation
    if (!passenger.age || typeof passenger.age !== "number") {
      errors.push(`${prefix}Age is required`)
    } else {
      if (passenger.age < VALIDATION_RULES.passenger.age.min) {
        errors.push(
          `${prefix}Age must be at least ${VALIDATION_RULES.passenger.age.min}`
        )
      }
      if (passenger.age > VALIDATION_RULES.passenger.age.max) {
        errors.push(
          `${prefix}Age must be no more than ${VALIDATION_RULES.passenger.age.max}`
        )
      }

      // Age-based berth restrictions
      if (passenger.age >= 60 && passenger.berth) {
        const seniorFriendlyBerths = [
          BerthPreference.LOWER,
          BerthPreference.NO_PREFERENCE
        ]
        if (!seniorFriendlyBerths.includes(passenger.berth)) {
          errors.push(
            `${prefix}Senior citizens should prefer lower berth for comfort`
          )
        }
      }

      if (passenger.age <= 12 && passenger.berth) {
        const childFriendlyBerths = [
          BerthPreference.LOWER,
          BerthPreference.NO_PREFERENCE
        ]
        if (!childFriendlyBerths.includes(passenger.berth)) {
          errors.push(`${prefix}Children should prefer lower berth for safety`)
        }
      }
    }

    // Gender validation
    if (!passenger.gender) {
      errors.push(`${prefix}Gender is required`)
    }

    // Phone number validation (if provided)
    if (passenger.phoneNumber) {
      if (
        !VALIDATION_RULES.passenger.phoneNumber.pattern.test(
          passenger.phoneNumber
        )
      ) {
        errors.push(`${prefix}Invalid phone number format`)
      }
    }

    // Email validation (if provided)
    if (passenger.email) {
      if (!VALIDATION_RULES.passenger.email.pattern.test(passenger.email)) {
        errors.push(`${prefix}Invalid email format`)
      }
    }

    // ID validation (if provided)
    if (passenger.idType && passenger.idNumber) {
      const idValidation = this.validateIdNumber(
        passenger.idType,
        passenger.idNumber
      )
      if (!idValidation.isValid) {
        errors.push(`${prefix}${idValidation.errors.join(", ")}`)
      }
    }

    // Nationality validation
    if (!passenger.nationality) {
      errors.push(`${prefix}Nationality is required`)
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate ID number based on type
   */
  validateIdNumber(idType: IdentityType, idNumber: string): ValidationResult {
    const errors: string[] = []

    if (!idNumber || typeof idNumber !== "string") {
      errors.push("ID number is required")
      return { isValid: false, errors }
    }

    const trimmedId = idNumber.trim()

    switch (idType) {
      case IdentityType.AADHAAR:
        if (!/^\d{12}$/.test(trimmedId)) {
          errors.push("Aadhaar number must be 12 digits")
        }
        break

      case IdentityType.PAN:
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(trimmedId.toUpperCase())) {
          errors.push("PAN number format is invalid (e.g., ABCDE1234F)")
        }
        break

      case IdentityType.PASSPORT:
        if (!/^[A-Z]{1}[0-9]{7}$/.test(trimmedId.toUpperCase())) {
          errors.push("Passport number format is invalid (e.g., A1234567)")
        }
        break

      case IdentityType.VOTER_ID:
        if (!/^[A-Z]{3}[0-9]{7}$/.test(trimmedId.toUpperCase())) {
          errors.push("Voter ID format is invalid (e.g., ABC1234567)")
        }
        break

      case IdentityType.DRIVING_LICENSE:
        if (trimmedId.length < 10 || trimmedId.length > 20) {
          errors.push("Driving license number must be 10-20 characters")
        }
        break

      case IdentityType.RATION_CARD:
        if (trimmedId.length < 5 || trimmedId.length > 15) {
          errors.push("Ration card number must be 5-15 characters")
        }
        break

      default:
        errors.push("Invalid ID type")
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate complete journey details
   */
  validateJourneyDetails(journey: Partial<JourneyDetails>): ValidationResult {
    const errors: string[] = []

    // From station validation
    if (!journey.from?.code) {
      errors.push("From station is required")
    } else {
      const fromValidation = this.validateStationCode(journey.from.code)
      if (!fromValidation.isValid) {
        errors.push(`From station: ${fromValidation.errors.join(", ")}`)
      }
    }

    // To station validation
    if (!journey.to?.code) {
      errors.push("To station is required")
    } else {
      const toValidation = this.validateStationCode(journey.to.code)
      if (!toValidation.isValid) {
        errors.push(`To station: ${toValidation.errors.join(", ")}`)
      }

      // Check if from and to are different
      if (journey.from?.code && journey.from.code === journey.to.code) {
        errors.push("From and to stations must be different")
      }
    }

    // Departure date validation
    if (!journey.departureDate) {
      errors.push("Departure date is required")
    } else {
      const dateValidation = this.validateJourneyDate(journey.departureDate)
      if (!dateValidation.isValid) {
        errors.push(`Departure date: ${dateValidation.errors.join(", ")}`)
      }
    }

    // Return date validation (if return journey)
    if (journey.isReturnJourney) {
      if (!journey.returnDate) {
        errors.push("Return date is required for return journey")
      } else if (journey.departureDate) {
        const departureDate = new Date(journey.departureDate)
        const returnDate = new Date(journey.returnDate)

        if (returnDate <= departureDate) {
          errors.push("Return date must be after departure date")
        }

        const maxReturnDate = new Date(departureDate)
        maxReturnDate.setDate(departureDate.getDate() + 30)

        if (returnDate > maxReturnDate) {
          errors.push("Return date cannot be more than 30 days after departure")
        }
      }
    }

    // Train class validation
    if (!journey.journeyClass) {
      errors.push("Train class is required")
    }

    // Quota validation
    if (!journey.quota) {
      errors.push("Quota is required")
    }

    // Class-quota compatibility
    if (journey.journeyClass && journey.quota) {
      const compatibilityValidation = this.validateClassQuotaCompatibility(
        journey.journeyClass,
        journey.quota
      )
      if (!compatibilityValidation.isValid) {
        errors.push(compatibilityValidation.errors.join(", "))
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate complete profile
   */
  validateProfile(profile: Partial<Profile>): ValidationResult {
    const errors: string[] = []

    // Profile name validation
    if (!profile.name || typeof profile.name !== "string") {
      errors.push("Profile name is required")
    } else {
      const name = profile.name.trim()
      if (name.length < VALIDATION_RULES.profile.name.minLength) {
        errors.push(
          `Profile name must be at least ${VALIDATION_RULES.profile.name.minLength} character`
        )
      }
      if (name.length > VALIDATION_RULES.profile.name.maxLength) {
        errors.push(
          `Profile name must be no more than ${VALIDATION_RULES.profile.name.maxLength} characters`
        )
      }
    }

    // Journey validation
    if (!profile.journey) {
      errors.push("Journey details are required")
    } else {
      const journeyValidation = this.validateJourneyDetails(profile.journey)
      if (!journeyValidation.isValid) {
        errors.push(...journeyValidation.errors)
      }
    }

    // Passengers validation
    if (
      !profile.passengers ||
      !Array.isArray(profile.passengers) ||
      profile.passengers.length === 0
    ) {
      errors.push("At least one passenger is required")
    } else {
      if (profile.passengers.length > 6) {
        errors.push("Maximum 6 passengers allowed per booking")
      }

      // Validate each passenger
      profile.passengers.forEach((passenger, index) => {
        const passengerValidation = this.validatePassenger(passenger, index)
        if (!passengerValidation.isValid) {
          errors.push(...passengerValidation.errors)
        }
      })

      // Check for duplicate names within the same profile
      const names = profile.passengers
        .map((p) => p.name?.toLowerCase().trim())
        .filter(Boolean)
      const duplicateNames = names.filter(
        (name, index) => names.indexOf(name) !== index
      )
      if (duplicateNames.length > 0) {
        errors.push("Passenger names must be unique within a profile")
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate profile name uniqueness
   */
  async validateProfileNameUniqueness(
    name: string,
    excludeId: string | null,
    existingProfiles: Profile[]
  ): Promise<ValidationResult> {
    const errors: string[] = []

    const normalizedName = name.toLowerCase().trim()
    const isDuplicate = existingProfiles.some(
      (profile) =>
        profile.name.toLowerCase().trim() === normalizedName &&
        profile.id !== excludeId
    )

    if (isDuplicate) {
      errors.push("A profile with this name already exists")
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate form data with real-time feedback
   */
  validateFormData(data: {
    profileName?: string
    journey?: Partial<JourneyDetails>
    passengers?: Partial<Passenger>[]
  }): FormErrors {
    const errors: FormErrors = {}

    // Profile validation
    if (data.profileName !== undefined) {
      const profileValidation = this.validateProfile({
        name: data.profileName,
        journey: data.journey as JourneyDetails,
        passengers: data.passengers as Passenger[]
      } as Profile)

      if (!profileValidation.isValid) {
        errors.profile = profileValidation.errors.map((error) => ({
          field: "name",
          message: error,
          code: "VALIDATION_ERROR"
        }))
      }
    }

    // Journey validation
    if (data.journey) {
      const journeyValidation = this.validateJourneyDetails(data.journey)
      if (!journeyValidation.isValid) {
        errors.journey = journeyValidation.errors.map((error) => ({
          field: "journey",
          message: error,
          code: "VALIDATION_ERROR"
        }))
      }
    }

    // Passengers validation
    if (data.passengers && Array.isArray(data.passengers)) {
      const passengerErrors: { [key: number]: ValidationError[] } = {}

      data.passengers.forEach((passenger, index) => {
        const passengerValidation = this.validatePassenger(passenger, index)
        if (!passengerValidation.isValid) {
          passengerErrors[index] = passengerValidation.errors.map((error) => ({
            field: "passenger",
            message: error,
            code: "VALIDATION_ERROR"
          }))
        }
      })

      if (Object.keys(passengerErrors).length > 0) {
        errors.passengers = passengerErrors
      }
    }

    return errors
  }

  /**
   * Get user-friendly error messages
   */
  getErrorMessage(field: string, code: string, value?: any): string {
    const messages: Record<string, string> = {
      REQUIRED: `${field} is required`,
      MIN_LENGTH: `${field} must be at least ${value} characters long`,
      MAX_LENGTH: `${field} must be no more than ${value} characters long`,
      INVALID_FORMAT: `${field} format is invalid`,
      INVALID_RANGE: `${field} must be between ${value?.min} and ${value?.max}`,
      DUPLICATE: `${field} already exists`,
      INCOMPATIBLE: `${field} is not compatible with selected options`
    }

    return messages[code] || `${field} is invalid`
  }
}

// Export singleton instance
export const enhancedValidator = EnhancedValidator.getInstance()

// Legacy exports for backward compatibility
export * from "./validation"
