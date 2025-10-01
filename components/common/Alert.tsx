import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react"
import React from "react"

import { cn, getAlertClasses } from "../../utils/classNames"

interface AlertProps {
  variant?: "success" | "warning" | "error" | "info"
  title?: string
  children: React.ReactNode
  onClose?: () => void
  className?: string
}

/**
 * Alert component for notifications and messages
 */
export const Alert: React.FC<AlertProps> = ({
  variant = "info",
  title,
  children,
  onClose,
  className
}) => {
  const icons = {
    success: CheckCircle,
    warning: AlertTriangle,
    error: AlertCircle,
    info: Info
  }

  const Icon = icons[variant]

  return (
    <div className={getAlertClasses(variant, className)}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className="h-5 w-5" />
        </div>

        <div className="ml-3 flex-1">
          {title && <h3 className="text-sm font-medium mb-1">{title}</h3>}
          <div className="text-sm">{children}</div>
        </div>

        {onClose && (
          <div className="ml-auto pl-3">
            <button
              type="button"
              className="inline-flex rounded-md hover:bg-white hover:bg-opacity-20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-current focus:ring-white p-1.5"
              onClick={onClose}>
              <span className="sr-only">Dismiss</span>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Specific alert variants
export const SuccessAlert: React.FC<Omit<AlertProps, "variant">> = (props) => (
  <Alert variant="success" {...props} />
)

export const WarningAlert: React.FC<Omit<AlertProps, "variant">> = (props) => (
  <Alert variant="warning" {...props} />
)

export const ErrorAlert: React.FC<Omit<AlertProps, "variant">> = (props) => (
  <Alert variant="error" {...props} />
)

export const InfoAlert: React.FC<Omit<AlertProps, "variant">> = (props) => (
  <Alert variant="info" {...props} />
)
