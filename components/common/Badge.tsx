import React from "react"

import { getBadgeClasses } from "../../utils/classNames"

interface BadgeProps {
  children: React.ReactNode
  variant?: "success" | "warning" | "error" | "info" | "neutral"
  size?: "sm" | "md"
  className?: string
}

/**
 * Badge component for status indicators
 */
export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  size = "md",
  className
}) => {
  return (
    <span className={getBadgeClasses(variant, size, className)}>
      {children}
    </span>
  )
}

// Specific badge variants
export const SuccessBadge: React.FC<Omit<BadgeProps, "variant">> = (props) => (
  <Badge variant="success" {...props} />
)

export const WarningBadge: React.FC<Omit<BadgeProps, "variant">> = (props) => (
  <Badge variant="warning" {...props} />
)

export const ErrorBadge: React.FC<Omit<BadgeProps, "variant">> = (props) => (
  <Badge variant="error" {...props} />
)

export const InfoBadge: React.FC<Omit<BadgeProps, "variant">> = (props) => (
  <Badge variant="info" {...props} />
)
