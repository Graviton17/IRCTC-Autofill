/**
 * Utility functions for the IRCTC Autofill Extension
 */

/**
 * Format a date relative to now (e.g., "2 hours ago", "3 days ago")
 */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date()
  const targetDate = typeof date === "string" ? new Date(date) : date
  const diffMs = now.getTime() - targetDate.getTime()

  // Handle future dates
  if (diffMs < 0) {
    return formatFutureTime(-diffMs)
  }

  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) return "Just now"
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`
  if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`
  if (weeks < 4) return `${weeks} week${weeks !== 1 ? "s" : ""} ago`
  if (months < 12) return `${months} month${months !== 1 ? "s" : ""} ago`
  return `${years} year${years !== 1 ? "s" : ""} ago`
}

/**
 * Format future time relative to now (e.g., "in 2 hours", "in 3 days")
 */
function formatFutureTime(diffMs: number): string {
  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) return "In a moment"
  if (minutes < 60) return `In ${minutes} minute${minutes !== 1 ? "s" : ""}`
  if (hours < 24) return `In ${hours} hour${hours !== 1 ? "s" : ""}`
  if (days < 7) return `In ${days} day${days !== 1 ? "s" : ""}`
  if (weeks < 4) return `In ${weeks} week${weeks !== 1 ? "s" : ""}`
  if (months < 12) return `In ${months} month${months !== 1 ? "s" : ""}`
  return `In ${years} year${years !== 1 ? "s" : ""}`
}

/**
 * Format file size in bytes to human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

/**
 * Format date to localized string
 */
export function formatDate(
  date: Date | string,
  options?: Intl.DateTimeFormatOptions
): string {
  const targetDate = typeof date === "string" ? new Date(date) : date

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }

  return targetDate.toLocaleDateString("en-IN", {
    ...defaultOptions,
    ...options
  })
}

/**
 * Format date to short format (e.g., "Dec 25, 2023")
 */
export function formatDateShort(date: Date | string): string {
  return formatDate(date, {
    year: "numeric",
    month: "short",
    day: "numeric"
  })
}

/**
 * Format date to time only (e.g., "2:30 PM")
 */
export function formatTime(date: Date | string): string {
  const targetDate = typeof date === "string" ? new Date(date) : date
  return targetDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  })
}

/**
 * Debounce function to limit the rate of function calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * Throttle function to limit the rate of function calls
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Generate a random UUID v4
 */
export function generateId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

/**
 * Safely parse JSON with fallback
 */
export function safeJsonParse<T>(jsonString: string, fallback: T): T {
  try {
    return JSON.parse(jsonString)
  } catch {
    return fallback
  }
}

/**
 * Create a download link for data export
 */
export function downloadJson(data: any, filename: string): void {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: "application/json" })
  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailPattern.test(email)
}

/**
 * Validate Indian phone number
 */
export function isValidPhoneNumber(phone: string): boolean {
  const phonePattern = /^[6-9]\d{9}$/
  return phonePattern.test(phone.replace(/\s+/g, ""))
}

/**
 * Capitalize first letter of each word
 */
export function titleCase(str: string): string {
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  )
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + "..."
}

/**
 * Sleep/delay function for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    console.error("Failed to copy to clipboard:", error)
    return false
  }
}

/**
 * Get minimum date for date inputs (today)
 */
export function getMinDate(): string {
  return new Date().toISOString().split("T")[0]
}

/**
 * Get maximum date for date inputs (120 days from today)
 */
export function getMaxDate(): string {
  const maxDate = new Date()
  maxDate.setDate(maxDate.getDate() + 120)
  return maxDate.toISOString().split("T")[0]
}

/**
 * Search stations (placeholder implementation)
 */
export function searchStations(query: string): string[] {
  // This would typically search a stations database
  // For now, return an empty array
  return []
}

/**
 * Format station display
 */
export function formatStationDisplay(station: any): string {
  if (typeof station === "string") return station
  if (station && station.name) {
    return station.code ? `${station.name} (${station.code})` : station.name
  }
  return "Unknown Station"
}
