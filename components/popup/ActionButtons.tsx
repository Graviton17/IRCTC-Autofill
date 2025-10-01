import React from "react"

import { cn } from "../../utils"

interface ActionButtonsProps {
  onAutofill: () => void
  onSaveProfile: () => void
  onOpenOptions: () => void
  isAutofilling?: boolean
  isSaving?: boolean
  isFormValid?: boolean
  className?: string
}

/**
 * ActionButtons component for main popup actions
 * Enhanced according to popup-page-specification.md
 */
export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onAutofill,
  onSaveProfile,
  onOpenOptions,
  isAutofilling = false,
  isSaving = false,
  isFormValid = false,
  className
}) => {
  return (
    <div className={cn("pt-4 border-t border-gray-200 space-y-3", className)}>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onSaveProfile}
          disabled={!isFormValid || isSaving}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
          {isSaving ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500"
                fill="none"
                viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            "Save Profile"
          )}
        </button>

        <button
          type="button"
          onClick={onAutofill}
          disabled={!isFormValid || isAutofilling}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
          {isAutofilling ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Filling...
            </>
          ) : (
            "Autofill Now"
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenOptions}
        className="w-full text-center text-sm text-primary-600 hover:text-primary-800 focus:outline-none focus:underline">
        Advanced Settings
      </button>
    </div>
  )
}
