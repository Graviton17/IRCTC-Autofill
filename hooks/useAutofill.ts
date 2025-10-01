import { useCallback, useState } from "react"

import { sendToBackground } from "@plasmohq/messaging"

import type { AutofillResult, Profile } from "../types"
import { storageManager } from "../utils/storage"

/**
 * Hook for autofill operations using the enhanced content script system
 */
export function useAutofill() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<AutofillResult | null>(null)

  // Perform autofill with a profile
  const autofill = useCallback(
    async (profile: Profile): Promise<AutofillResult> => {
      try {
        setLoading(true)
        setError(null)

        // Send autofill request via background message handler
        const response = await sendToBackground({
          name: "autofill",
          body: {
            profile,
            settings: {
              fillDelay: 500,
              retryCount: 3,
              showFeedback: true
            }
          }
        })

        // Transform the response to match AutofillResult interface
        const result: AutofillResult = {
          success: response.success,
          message: response.success
            ? `Successfully filled ${response.fieldsFilled || 0} out of ${response.fieldsFound || 0} fields`
            : response.error || "Autofill failed",
          errors: response.success
            ? undefined
            : [response.error || "Unknown error"],
          filledFields: [], // Would need to track specific field names
          skippedFields: [], // Would need to track specific field names
          executionTime: 0 // Would need to measure this
        }

        setLastResult(result)

        if (!result.success) {
          setError(result.message)
        } else {
          // Update last used profile if successful
          await storageManager.setLastUsedProfile(profile.id)
        }

        return result
      } catch (err) {
        console.error("Error during autofill:", err)
        const errorResult: AutofillResult = {
          success: false,
          message:
            err instanceof Error ? err.message : "Unknown error occurred",
          errors: [
            err instanceof Error ? err.message : "Unknown error occurred"
          ],
          filledFields: [],
          skippedFields: [],
          executionTime: 0
        }

        setError(errorResult.message)
        setLastResult(errorResult)
        return errorResult
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // Check if current page is compatible with autofill
  const checkPageCompatibility = useCallback(async (): Promise<boolean> => {
    try {
      // Get active tab
      const [activeTab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      })

      if (!activeTab?.url) {
        return false
      }

      // Check if it's an IRCTC page
      const isIRCTCPage = activeTab.url.includes("irctc.co.in")

      if (!isIRCTCPage) {
        return false
      }

      // Try to get page status from content script
      try {
        const response = await chrome.tabs.sendMessage(activeTab.id!, {
          action: "getPageStatus"
        })

        return response?.success && response?.pageType !== "unknown"
      } catch {
        // Content script not ready, but page is IRCTC so it's potentially compatible
        return true
      }
    } catch (err) {
      console.error("Error checking page compatibility:", err)
      return false
    }
  }, [])

  // Clear previous results and errors
  const clearResults = useCallback(() => {
    setError(null)
    setLastResult(null)
  }, [])

  return {
    loading,
    error,
    lastResult,
    autofill,
    checkPageCompatibility,
    clearResults
  }
}
