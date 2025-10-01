import type { PlasmoCSConfig } from "plasmo"

import type { JourneyDetails, Passenger, Profile } from "../types"
import { ErrorHandler, ErrorSeverity, ErrorType } from "../utils/errorHandling"

// Initialize error handler
const errorHandler = ErrorHandler.getInstance()

export const config: PlasmoCSConfig = {
  matches: ["*://*.irctc.co.in/*", "*://www.irctc.co.in/*"],
  all_frames: false,
  run_at: "document_idle"
}

// IRCTC form selectors - updated for current IRCTC website structure
const IRCTC_SELECTORS = {
  // Journey Details
  fromStation: 'input[placeholder*="From"]',
  toStation: 'input[placeholder*="To"]',
  journeyDate: 'input[placeholder*="Journey Date"]',
  returnDate: 'input[placeholder*="Return Date"]',
  journeyClass: 'select[formcontrolname="journeyClass"]',
  quota: 'select[formcontrolname="quotaType"]',

  // Alternative selectors for different IRCTC pages
  fromStationAlt: 'input[id*="origin"]',
  toStationAlt: 'input[id*="destination"]',
  departureDateAlt: 'input[id*="jDate"]',

  // Passenger details
  passengerName: 'input[formcontrolname="passengerName"]',
  passengerAge: 'input[formcontrolname="passengerAge"]',
  passengerGender: 'select[formcontrolname="passengerGender"]',
  passengerBerth: 'select[formcontrolname="passengerBerthChoice"]',
  passengerNationality: 'select[formcontrolname="passengerNationality"]',

  // Contact details
  mobileNumber: 'input[formcontrolname="mobileNumber"]',
  emailId: 'input[formcontrolname="email"]',

  // Buttons
  searchTrainsBtn: 'button[type="submit"]',
  bookNowBtn: 'button[class*="book-now"]',
  continueBtn: 'button[class*="continue"]',

  // Page indicators
  searchPage: "app-main-page",
  passengerPage: "app-passenger-details",
  paymentPage: "app-payment"
}

// Form field types for better type safety
interface FormField {
  selector: string
  value: string | number
  type: "input" | "select" | "date"
  required?: boolean
}

// Autofill status types
type AutofillStatus = "idle" | "running" | "success" | "error" | "partial"

class IRCTCAutofiller {
  private status: AutofillStatus = "idle"
  private fillDelay: number = 500 // Default delay between form fills
  private maxRetries: number = 3
  private observers: MutationObserver[] = []

  constructor() {
    this.setupMessageListener()
    this.detectCurrentPage()
  }

  /**
   * Set up message listener for autofill requests
   */
  private setupMessageListener(): void {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === "autofill") {
        this.handleAutofillRequest(request.profile)
          .then((result) => sendResponse({ success: true, result }))
          .catch((error) =>
            sendResponse({ success: false, error: error.message })
          )
        return true // Keep message channel open for async response
      }

      if (request.action === "getPageStatus") {
        sendResponse({
          success: true,
          pageType: this.detectCurrentPage(),
          status: this.status
        })
      }
    })
  }

  /**
   * Detect which IRCTC page we're currently on
   */
  private detectCurrentPage(): string {
    if (document.querySelector(IRCTC_SELECTORS.searchPage)) {
      return "search"
    }
    if (document.querySelector(IRCTC_SELECTORS.passengerPage)) {
      return "passenger"
    }
    if (document.querySelector(IRCTC_SELECTORS.paymentPage)) {
      return "payment"
    }
    return "unknown"
  }

  /**
   * Main autofill handler
   */
  private async handleAutofillRequest(
    profile: Profile
  ): Promise<{ pageType: string; fieldsFound: number; fieldsFilled: number }> {
    try {
      this.status = "running"
      const pageType = this.detectCurrentPage()

      let result = { pageType, fieldsFound: 0, fieldsFilled: 0 }

      switch (pageType) {
        case "search":
          result = await this.fillSearchPage(profile)
          break
        case "passenger":
          result = await this.fillPassengerPage(profile)
          break
        default:
          throw new Error(`Autofill not supported on page type: ${pageType}`)
      }

      this.status =
        result.fieldsFilled === result.fieldsFound ? "success" : "partial"
      return result
    } catch (error) {
      this.status = "error"

      // Use centralized error handling
      const appError = errorHandler.handleError(
        ErrorType.AUTOFILL,
        ErrorSeverity.HIGH,
        "Autofill operation failed",
        error instanceof Error ? error.message : String(error),
        {
          component: "IRCTCAutofiller",
          function: "fillForm",
          pageUrl: window.location.href,
          profileId: profile.id
        }
      )

      console.error("Autofill error:", error)
      throw error
    }
  }

  /**
   * Fill the train search page
   */
  private async fillSearchPage(
    profile: Profile
  ): Promise<{ pageType: string; fieldsFound: number; fieldsFilled: number }> {
    const journey = profile.journey
    const fields: FormField[] = []

    // Prepare form fields for journey details
    if (journey.from?.code) {
      fields.push({
        selector: IRCTC_SELECTORS.fromStation,
        value: journey.from.code,
        type: "input",
        required: true
      })
    }

    if (journey.to?.code) {
      fields.push({
        selector: IRCTC_SELECTORS.toStation,
        value: journey.to.code,
        type: "input",
        required: true
      })
    }

    if (journey.departureDate) {
      fields.push({
        selector: IRCTC_SELECTORS.journeyDate,
        value: this.formatDateForIRCTC(journey.departureDate),
        type: "date",
        required: true
      })
    }

    if (journey.returnDate) {
      fields.push({
        selector: IRCTC_SELECTORS.returnDate,
        value: this.formatDateForIRCTC(journey.returnDate),
        type: "date"
      })
    }

    if (journey.journeyClass) {
      fields.push({
        selector: IRCTC_SELECTORS.journeyClass,
        value: journey.journeyClass,
        type: "select"
      })
    }

    if (journey.quota) {
      fields.push({
        selector: IRCTC_SELECTORS.quota,
        value: journey.quota,
        type: "select"
      })
    }

    return await this.fillFormFields(fields, "search")
  }

  /**
   * Fill the passenger details page
   */
  private async fillPassengerPage(
    profile: Profile
  ): Promise<{ pageType: string; fieldsFound: number; fieldsFilled: number }> {
    const passengers = profile.passengers
    const fields: FormField[] = []

    // Fill passenger details for each passenger
    passengers.forEach((passenger, index) => {
      const selectorPrefix = index === 0 ? "" : `[data-passenger="${index}"] `

      if (passenger.name) {
        fields.push({
          selector: `${selectorPrefix}${IRCTC_SELECTORS.passengerName}`,
          value: passenger.name,
          type: "input",
          required: true
        })
      }

      if (passenger.age) {
        fields.push({
          selector: `${selectorPrefix}${IRCTC_SELECTORS.passengerAge}`,
          value: passenger.age,
          type: "input",
          required: true
        })
      }

      if (passenger.gender) {
        fields.push({
          selector: `${selectorPrefix}${IRCTC_SELECTORS.passengerGender}`,
          value: passenger.gender,
          type: "select",
          required: true
        })
      }

      if (passenger.berth) {
        fields.push({
          selector: `${selectorPrefix}${IRCTC_SELECTORS.passengerBerth}`,
          value: passenger.berth,
          type: "select"
        })
      }

      if (passenger.nationality) {
        fields.push({
          selector: `${selectorPrefix}${IRCTC_SELECTORS.passengerNationality}`,
          value: passenger.nationality,
          type: "select"
        })
      }
    })

    // Fill contact details from first passenger
    const primaryPassenger =
      passengers.find((p) => p.isPrimaryPassenger) || passengers[0]

    if (primaryPassenger?.phoneNumber) {
      fields.push({
        selector: IRCTC_SELECTORS.mobileNumber,
        value: primaryPassenger.phoneNumber,
        type: "input",
        required: true
      })
    }

    if (primaryPassenger?.email) {
      fields.push({
        selector: IRCTC_SELECTORS.emailId,
        value: primaryPassenger.email,
        type: "input",
        required: true
      })
    }

    return await this.fillFormFields(fields, "passenger")
  }

  /**
   * Fill form fields with retry logic and proper timing
   */
  private async fillFormFields(
    fields: FormField[],
    pageType: string
  ): Promise<{ pageType: string; fieldsFound: number; fieldsFilled: number }> {
    let fieldsFound = 0
    let fieldsFilled = 0

    for (const field of fields) {
      const element = await this.waitForElement(field.selector)

      if (element) {
        fieldsFound++

        try {
          const success = await this.fillFormField(element, field)
          if (success) {
            fieldsFilled++
          }
        } catch (error) {
          // Use centralized error handling for field-level errors
          errorHandler.handleError(
            ErrorType.AUTOFILL,
            ErrorSeverity.MEDIUM,
            `Failed to fill field ${field.selector}`,
            error instanceof Error ? error.message : String(error),
            {
              component: "IRCTCAutofiller",
              function: "fillFormFields",
              pageUrl: window.location.href
            }
          )

          console.warn(`Failed to fill field ${field.selector}:`, error)
        }

        // Add delay between field fills to avoid rate limiting
        await this.delay(this.fillDelay)
      } else if (field.required) {
        console.warn(`Required field not found: ${field.selector}`)
      }
    }

    return { pageType, fieldsFound, fieldsFilled }
  }

  /**
   * Fill a single form field
   */
  private async fillFormField(
    element: HTMLElement,
    field: FormField
  ): Promise<boolean> {
    try {
      // Focus the element first
      element.focus()

      if (field.type === "input" || field.type === "date") {
        const input = element as HTMLInputElement

        // Clear existing value
        input.value = ""

        // Set new value
        input.value = String(field.value)

        // Trigger events to ensure the framework detects the change
        input.dispatchEvent(new Event("input", { bubbles: true }))
        input.dispatchEvent(new Event("change", { bubbles: true }))
        input.dispatchEvent(new Event("blur", { bubbles: true }))
      } else if (field.type === "select") {
        const select = element as HTMLSelectElement

        // Find option by value or text
        const option = Array.from(select.options).find(
          (opt) => opt.value === field.value || opt.text === field.value
        )

        if (option) {
          select.selectedIndex = option.index
          select.dispatchEvent(new Event("change", { bubbles: true }))
        } else {
          console.warn(`Option not found for value: ${field.value}`)
          return false
        }
      }

      return true
    } catch (error) {
      console.error("Error filling field:", error)
      return false
    }
  }

  /**
   * Wait for an element to appear in the DOM
   */
  private waitForElement(
    selector: string,
    timeout: number = 5000
  ): Promise<HTMLElement | null> {
    return new Promise((resolve) => {
      const element = document.querySelector(selector) as HTMLElement

      if (element) {
        resolve(element)
        return
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector) as HTMLElement
        if (element) {
          observer.disconnect()
          resolve(element)
        }
      })

      observer.observe(document.body, {
        childList: true,
        subtree: true
      })

      this.observers.push(observer)

      // Timeout fallback
      setTimeout(() => {
        observer.disconnect()
        resolve(null)
      }, timeout)
    })
  }

  /**
   * Format date for IRCTC input fields
   */
  private formatDateForIRCTC(dateString: string): string {
    const date = new Date(dateString)
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      })
      .replace(/\//g, "-")
  }

  /**
   * Delay utility function
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  /**
   * Cleanup observers when content script is unloaded
   */
  public cleanup(): void {
    this.observers.forEach((observer) => observer.disconnect())
    this.observers = []
  }
}

// Initialize the autofiller
const autofiller = new IRCTCAutofiller()

// Cleanup on page unload
window.addEventListener("beforeunload", () => {
  autofiller.cleanup()
})

// Add visual feedback for autofill process
const showAutofillFeedback = (
  message: string,
  type: "success" | "error" | "info" = "info"
): void => {
  // Remove existing feedback
  const existing = document.getElementById("irctc-autofill-feedback")
  if (existing) {
    existing.remove()
  }

  // Create feedback element
  const feedback = document.createElement("div")
  feedback.id = "irctc-autofill-feedback"
  feedback.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    padding: 12px 16px;
    border-radius: 8px;
    color: white;
    font-family: Arial, sans-serif;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    animation: slideIn 0.3s ease-out;
    max-width: 300px;
  `

  // Set colors based on type
  const colors = {
    success: "#10B981",
    error: "#EF4444",
    info: "#3B82F6"
  }
  feedback.style.backgroundColor = colors[type]

  feedback.textContent = message

  // Add animation keyframes
  if (!document.getElementById("autofill-animations")) {
    const style = document.createElement("style")
    style.id = "autofill-animations"
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `
    document.head.appendChild(style)
  }

  document.body.appendChild(feedback)

  // Auto-remove after 3 seconds
  setTimeout(() => {
    if (feedback.parentNode) {
      feedback.style.animation = "slideIn 0.3s ease-out reverse"
      setTimeout(() => feedback.remove(), 300)
    }
  }, 3000)
}

// Export for debugging
;(window as any).IRCTCAutofiller = {
  showFeedback: showAutofillFeedback,
  detectPage: () => autofiller["detectCurrentPage"]()
}
