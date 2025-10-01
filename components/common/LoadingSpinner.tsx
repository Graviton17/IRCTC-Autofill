import { Loader2 } from "lucide-react"
import React from "react"

import { cn, getSpinnerClasses } from "../../utils/classNames"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
  text?: string
}

/**
 * Loading Spinner component
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  className,
  text
}) => {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <Loader2 className={getSpinnerClasses(size)} />
      {text && <span className="ml-2 text-sm text-secondary-600">{text}</span>}
    </div>
  )
}

/**
 * Full page loading overlay
 */
interface LoadingOverlayProps {
  visible: boolean
  text?: string
  className?: string
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  text = "Loading...",
  className
}) => {
  if (!visible) return null

  return (
    <div
      className={cn(
        "fixed inset-0 bg-secondary-900 bg-opacity-50 flex items-center justify-center z-50",
        className
      )}>
      <div className="bg-white rounded-lg p-6 shadow-large">
        <LoadingSpinner size="lg" text={text} />
      </div>
    </div>
  )
}

/**
 * Inline loading state for buttons and small areas
 */
interface InlineLoadingProps {
  loading: boolean
  children: React.ReactNode
  loadingText?: string
  className?: string
}

export const InlineLoading: React.FC<InlineLoadingProps> = ({
  loading,
  children,
  loadingText,
  className
}) => {
  if (loading) {
    return (
      <div className={cn("flex items-center justify-center py-2", className)}>
        <LoadingSpinner size="sm" text={loadingText} />
      </div>
    )
  }

  return <>{children}</>
}
