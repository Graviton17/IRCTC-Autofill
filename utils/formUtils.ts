/**
 * Enhanced form utilities for IRCTC autofill
 */

// Form field detection strategies
export interface FieldStrategy {
  selectors: string[]
  validate?: (element: HTMLElement) => boolean
  transform?: (value: string) => string
}

// Enhanced selectors with fallbacks for different IRCTC page versions
export const ENHANCED_IRCTC_SELECTORS = {
  // Station inputs with multiple fallback strategies
  fromStation: {
    selectors: [
      'input[placeholder*="From"]',
      'input[formcontrolname*="origin"]',
      'input[id*="origin"]',
      'input[name*="origin"]',
      'input[class*="from-station"]',
      ".journey-form input:first-of-type",
      "#jp-input_0"
    ],
    validate: (el: HTMLElement) => {
      const input = el as HTMLInputElement
      const placeholder = input.placeholder?.toLowerCase() || ""
      const label =
        el
          .closest(".form-group")
          ?.querySelector("label")
          ?.textContent?.toLowerCase() || ""
      return (
        placeholder.includes("from") ||
        placeholder.includes("origin") ||
        label.includes("from")
      )
    }
  },

  toStation: {
    selectors: [
      'input[placeholder*="To"]',
      'input[formcontrolname*="destination"]',
      'input[id*="destination"]',
      'input[name*="destination"]',
      'input[class*="to-station"]',
      ".journey-form input:nth-of-type(2)",
      "#jp-input_1"
    ],
    validate: (el: HTMLElement) => {
      const input = el as HTMLInputElement
      const placeholder = input.placeholder?.toLowerCase() || ""
      const label =
        el
          .closest(".form-group")
          ?.querySelector("label")
          ?.textContent?.toLowerCase() || ""
      return (
        placeholder.includes("to") ||
        placeholder.includes("destination") ||
        label.includes("to")
      )
    }
  },

  departureDate: {
    selectors: [
      'input[placeholder*="Journey Date"]',
      'input[placeholder*="Departure"]',
      'input[formcontrolname*="date"]',
      'input[id*="jDate"]',
      'input[id*="departure"]',
      'input[type="date"]',
      ".date-picker input",
      "#jDate"
    ],
    validate: (el: HTMLElement) => {
      const input = el as HTMLInputElement
      return (
        input.type === "date" ||
        input.placeholder?.toLowerCase().includes("date")
      )
    },
    transform: (value: string) => {
      // Transform date to DD-MM-YYYY format for IRCTC
      const date = new Date(value)
      return date.toLocaleDateString("en-GB").replace(/\//g, "-")
    }
  },

  journeyClass: {
    selectors: [
      'select[formcontrolname="journeyClass"]',
      'select[name*="class"]',
      'select[id*="class"]',
      ".class-selector select",
      "#journeyClass"
    ],
    validate: (el: HTMLElement) => {
      const select = el as HTMLSelectElement
      const options = Array.from(select.options).map((opt) =>
        opt.text.toLowerCase()
      )
      return options.some(
        (text) =>
          text.includes("sleeper") ||
          text.includes("ac") ||
          text.includes("1a") ||
          text.includes("2a") ||
          text.includes("3a")
      )
    }
  },

  // Passenger form selectors
  passengerName: {
    selectors: [
      'input[formcontrolname="passengerName"]',
      'input[placeholder*="Name"]',
      'input[name*="name"]',
      ".passenger-name input",
      'input[id*="name"]'
    ],
    validate: (el: HTMLElement) => {
      const input = el as HTMLInputElement
      const placeholder = input.placeholder?.toLowerCase() || ""
      return placeholder.includes("name") && !placeholder.includes("user")
    }
  },

  passengerAge: {
    selectors: [
      'input[formcontrolname="passengerAge"]',
      'input[placeholder*="Age"]',
      'input[name*="age"]',
      ".passenger-age input",
      'input[id*="age"]'
    ],
    validate: (el: HTMLElement) => {
      const input = el as HTMLInputElement
      return (
        input.type === "number" ||
        input.placeholder?.toLowerCase().includes("age")
      )
    }
  },

  passengerGender: {
    selectors: [
      'select[formcontrolname="passengerGender"]',
      'select[name*="gender"]',
      'select[id*="gender"]',
      ".passenger-gender select"
    ],
    validate: (el: HTMLElement) => {
      const select = el as HTMLSelectElement
      const options = Array.from(select.options).map((opt) =>
        opt.text.toLowerCase()
      )
      return options.some(
        (text) => text.includes("male") || text.includes("female")
      )
    }
  }
}

/**
 * Smart element finder with fallback strategies
 */
export class SmartElementFinder {
  private cache = new Map<string, HTMLElement>()

  /**
   * Find element using multiple strategies
   */
  async findElement(
    fieldKey: keyof typeof ENHANCED_IRCTC_SELECTORS,
    timeout = 5000
  ): Promise<HTMLElement | null> {
    const strategy = ENHANCED_IRCTC_SELECTORS[fieldKey]

    // Try each selector in order
    for (const selector of strategy.selectors) {
      const element = await this.waitForElement(
        selector,
        timeout / strategy.selectors.length
      )

      if (element) {
        // Validate if validation function exists
        if (strategy.validate && !strategy.validate(element)) {
          continue
        }

        // Cache successful find
        this.cache.set(fieldKey, element)
        return element
      }
    }

    return null
  }

  /**
   * Wait for element with mutation observer
   */
  private waitForElement(
    selector: string,
    timeout: number
  ): Promise<HTMLElement | null> {
    return new Promise((resolve) => {
      // Check if element already exists
      const existing = document.querySelector(selector) as HTMLElement
      if (existing) {
        resolve(existing)
        return
      }

      // Set up mutation observer
      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector) as HTMLElement
        if (element) {
          observer.disconnect()
          resolve(element)
        }
      })

      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true
      })

      // Timeout fallback
      setTimeout(() => {
        observer.disconnect()
        resolve(null)
      }, timeout)
    })
  }

  /**
   * Clear element cache
   */
  clearCache(): void {
    this.cache.clear()
  }
}

/**
 * Form validation utilities
 */
export class FormValidator {
  /**
   * Validate IRCTC station code format
   */
  static validateStationCode(code: string): boolean {
    // IRCTC station codes are typically 2-5 uppercase letters
    return /^[A-Z]{2,5}$/.test(code)
  }

  /**
   * Validate date format
   */
  static validateDate(dateString: string): boolean {
    const date = new Date(dateString)
    return !isNaN(date.getTime()) && date > new Date()
  }

  /**
   * Validate passenger name
   */
  static validatePassengerName(name: string): boolean {
    // Name should be at least 2 characters, only letters and spaces
    return /^[A-Za-z\s]{2,}$/.test(name.trim())
  }

  /**
   * Validate age
   */
  static validateAge(age: number): boolean {
    return age > 0 && age <= 120
  }
}

/**
 * Error recovery strategies
 */
export class ErrorRecovery {
  private retryCount = 0
  private maxRetries = 3

  /**
   * Retry form fill with exponential backoff
   */
  async retryWithBackoff<T>(
    operation: () => Promise<T>,
    context: string
  ): Promise<T> {
    try {
      return await operation()
    } catch (error) {
      this.retryCount++

      if (this.retryCount >= this.maxRetries) {
        throw new Error(
          `${context} failed after ${this.maxRetries} attempts: ${error}`
        )
      }

      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, this.retryCount - 1) * 1000
      await new Promise((resolve) => setTimeout(resolve, delay))

      return this.retryWithBackoff(operation, context)
    }
  }

  /**
   * Reset retry counter
   */
  reset(): void {
    this.retryCount = 0
  }
}

/**
 * Visual feedback for form filling
 */
export class VisualFeedback {
  private static readonly HIGHLIGHT_CLASS = "irctc-autofill-highlight"

  /**
   * Highlight field being filled
   */
  static highlightField(element: HTMLElement): void {
    // Add highlight class
    element.classList.add(this.HIGHLIGHT_CLASS)

    // Add CSS if not already present
    if (!document.getElementById("irctc-autofill-styles")) {
      const style = document.createElement("style")
      style.id = "irctc-autofill-styles"
      style.textContent = `
        .${this.HIGHLIGHT_CLASS} {
          outline: 2px solid #3B82F6 !important;
          outline-offset: 2px !important;
          animation: autofill-pulse 0.5s ease-in-out !important;
        }
        
        @keyframes autofill-pulse {
          0% { outline-color: #3B82F6; }
          50% { outline-color: #10B981; }
          100% { outline-color: #3B82F6; }
        }
      `
      document.head.appendChild(style)
    }

    // Remove highlight after 2 seconds
    setTimeout(() => {
      element.classList.remove(this.HIGHLIGHT_CLASS)
    }, 2000)
  }

  /**
   * Show progress indicator
   */
  static showProgress(current: number, total: number): void {
    const progressId = "irctc-autofill-progress"
    let progressBar = document.getElementById(progressId)

    if (!progressBar) {
      progressBar = document.createElement("div")
      progressBar.id = progressId
      progressBar.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10001;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 20px;
        border-radius: 8px;
        font-family: Arial, sans-serif;
        text-align: center;
        min-width: 200px;
      `
      document.body.appendChild(progressBar)
    }

    const percentage = Math.round((current / total) * 100)
    progressBar.innerHTML = `
      <div style="margin-bottom: 10px;">Filling Form...</div>
      <div style="background: #374151; border-radius: 4px; overflow: hidden; height: 8px;">
        <div style="background: #10B981; height: 100%; width: ${percentage}%; transition: width 0.3s ease;"></div>
      </div>
      <div style="margin-top: 8px; font-size: 12px;">${current} / ${total} fields</div>
    `

    // Auto-remove when complete
    if (current >= total) {
      setTimeout(() => {
        progressBar?.remove()
      }, 1000)
    }
  }
}

/**
 * Performance monitoring
 */
export class PerformanceMonitor {
  private startTime: number = 0
  private metrics: Record<string, number> = {}

  /**
   * Start timing
   */
  start(): void {
    this.startTime = performance.now()
  }

  /**
   * Record metric
   */
  recordMetric(name: string, value?: number): void {
    this.metrics[name] = value ?? performance.now() - this.startTime
  }

  /**
   * Get all metrics
   */
  getMetrics(): Record<string, number> {
    return { ...this.metrics }
  }

  /**
   * Reset metrics
   */
  reset(): void {
    this.metrics = {}
    this.startTime = 0
  }
}
