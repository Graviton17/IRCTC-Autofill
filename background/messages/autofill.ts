import type { PlasmoMessaging } from "@plasmohq/messaging"

import type { Profile } from "../../types"

export interface AutofillRequest {
  profile: Profile
  settings?: {
    fillDelay?: number
    retryCount?: number
    showFeedback?: boolean
  }
}

export interface AutofillResponse {
  success: boolean
  pageType?: string
  fieldsFound?: number
  fieldsFilled?: number
  error?: string
}

const handler: PlasmoMessaging.MessageHandler<
  AutofillRequest,
  AutofillResponse
> = async (req, res) => {
  try {
    if (!req.body) {
      res.send({
        success: false,
        error: "No request body provided"
      })
      return
    }

    const { profile, settings = {} } = req.body

    if (!profile) {
      res.send({
        success: false,
        error: "No profile provided"
      })
      return
    }

    // Get active tab
    const [activeTab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    })

    if (!activeTab?.id) {
      res.send({
        success: false,
        error: "No active tab found"
      })
      return
    }

    // Check if tab is an IRCTC page
    if (!activeTab.url?.includes("irctc.co.in")) {
      res.send({
        success: false,
        error: "Please navigate to IRCTC website first"
      })
      return
    }

    try {
      // Send autofill message to content script
      const response = await chrome.tabs.sendMessage(activeTab.id, {
        action: "autofill",
        profile,
        settings
      })

      if (response?.success) {
        res.send({
          success: true,
          pageType: response.result.pageType,
          fieldsFound: response.result.fieldsFound,
          fieldsFilled: response.result.fieldsFilled
        })
      } else {
        res.send({
          success: false,
          error: response?.error || "Autofill failed"
        })
      }
    } catch (error) {
      // Content script might not be ready, try to inject it
      try {
        await chrome.scripting.executeScript({
          target: { tabId: activeTab.id },
          files: ["content/autofill.js"]
        })

        // Retry after injection
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const retryResponse = await chrome.tabs.sendMessage(activeTab.id, {
          action: "autofill",
          profile,
          settings
        })

        if (retryResponse?.success) {
          res.send({
            success: true,
            pageType: retryResponse.result.pageType,
            fieldsFound: retryResponse.result.fieldsFound,
            fieldsFilled: retryResponse.result.fieldsFilled
          })
        } else {
          res.send({
            success: false,
            error: retryResponse?.error || "Autofill failed after retry"
          })
        }
      } catch (injectionError) {
        console.error("Failed to inject content script:", injectionError)
        res.send({
          success: false,
          error: "Failed to initialize autofill on this page"
        })
      }
    }
  } catch (error) {
    console.error("Autofill background error:", error)
    res.send({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred"
    })
  }
}

export default handler
