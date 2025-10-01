import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Utility function to merge Tailwind CSS classes with clsx and tailwind-merge
 * This function combines clsx for conditional classes with tailwind-merge to resolve conflicts
 *
 * @param inputs - Class values to merge
 * @returns Merged class string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generate button classes based on variant and size
 */
export function getButtonClasses(
  variant: "primary" | "secondary" | "outline" | "ghost" | "danger" = "primary",
  size: "sm" | "md" | "lg" = "md",
  disabled: boolean = false,
  loading: boolean = false,
  className?: string
): string {
  const baseClasses =
    "inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"

  const variantClasses = {
    primary:
      "bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500",
    secondary:
      "bg-secondary-100 hover:bg-secondary-200 text-secondary-900 focus:ring-secondary-500",
    outline:
      "border border-secondary-300 hover:bg-secondary-50 text-secondary-700 focus:ring-secondary-500",
    ghost: "hover:bg-secondary-100 text-secondary-700 focus:ring-secondary-500",
    danger: "bg-error-600 hover:bg-error-700 text-white focus:ring-error-500"
  }

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg"
  }

  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed" : ""
  const loadingClasses = loading ? "cursor-wait" : ""

  return cn(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    disabledClasses,
    loadingClasses,
    className
  )
}

/**
 * Generate input field classes
 */
export function getInputClasses(
  error: boolean = false,
  disabled: boolean = false,
  className?: string
): string {
  const baseClasses =
    "w-full px-3 py-2 border rounded-lg text-secondary-900 placeholder-secondary-500 focus:outline-none focus:ring-2 transition-colors duration-200"

  const stateClasses = error
    ? "border-error-300 focus:ring-error-500 focus:border-error-500"
    : "border-secondary-300 focus:ring-primary-500 focus:border-primary-500"

  const disabledClasses = disabled
    ? "bg-secondary-50 cursor-not-allowed"
    : "bg-white"

  return cn(baseClasses, stateClasses, disabledClasses, className)
}

/**
 * Generate dropdown/select classes
 */
export function getSelectClasses(
  error: boolean = false,
  disabled: boolean = false,
  className?: string
): string {
  const baseClasses =
    "w-full px-3 py-2 border rounded-lg text-secondary-900 bg-white focus:outline-none focus:ring-2 transition-colors duration-200 cursor-pointer"

  const stateClasses = error
    ? "border-error-300 focus:ring-error-500 focus:border-error-500"
    : "border-secondary-300 focus:ring-primary-500 focus:border-primary-500"

  const disabledClasses = disabled
    ? "bg-secondary-50 cursor-not-allowed opacity-50"
    : ""

  return cn(baseClasses, stateClasses, disabledClasses, className)
}

/**
 * Generate card classes
 */
export function getCardClasses(
  elevated: boolean = false,
  className?: string
): string {
  const baseClasses = "bg-white rounded-xl border border-secondary-200"
  const shadowClasses = elevated ? "shadow-medium" : "shadow-soft"

  return cn(baseClasses, shadowClasses, className)
}

/**
 * Generate badge classes
 */
export function getBadgeClasses(
  variant: "success" | "warning" | "error" | "info" | "neutral" = "neutral",
  size: "sm" | "md" = "md",
  className?: string
): string {
  const baseClasses = "inline-flex items-center rounded-full font-medium"

  const variantClasses = {
    success: "bg-success-100 text-success-800",
    warning: "bg-warning-100 text-warning-800",
    error: "bg-error-100 text-error-800",
    info: "bg-primary-100 text-primary-800",
    neutral: "bg-secondary-100 text-secondary-800"
  }

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm"
  }

  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className)
}

/**
 * Generate alert classes
 */
export function getAlertClasses(
  variant: "success" | "warning" | "error" | "info" = "info",
  className?: string
): string {
  const baseClasses = "p-4 rounded-lg border"

  const variantClasses = {
    success: "bg-success-50 border-success-200 text-success-800",
    warning: "bg-warning-50 border-warning-200 text-warning-800",
    error: "bg-error-50 border-error-200 text-error-800",
    info: "bg-primary-50 border-primary-200 text-primary-800"
  }

  return cn(baseClasses, variantClasses[variant], className)
}

/**
 * Generate loading spinner classes
 */
export function getSpinnerClasses(
  size: "sm" | "md" | "lg" = "md",
  className?: string
): string {
  const baseClasses = "animate-spin rounded-full border-2 border-secondary-300"

  const sizeClasses = {
    sm: "h-4 w-4 border-t-primary-600",
    md: "h-6 w-6 border-t-primary-600",
    lg: "h-8 w-8 border-t-primary-600"
  }

  return cn(baseClasses, sizeClasses[size], className)
}

/**
 * Generate form group classes
 */
export function getFormGroupClasses(className?: string): string {
  return cn("space-y-2", className)
}

/**
 * Generate form label classes
 */
export function getFormLabelClasses(
  required: boolean = false,
  className?: string
): string {
  const baseClasses = "block text-sm font-medium text-secondary-700"
  const requiredClasses = required
    ? 'after:content-["*"] after:text-error-500 after:ml-1'
    : ""

  return cn(baseClasses, requiredClasses, className)
}

/**
 * Generate error text classes
 */
export function getErrorTextClasses(className?: string): string {
  return cn("text-sm text-error-600 mt-1", className)
}

/**
 * Generate help text classes
 */
export function getHelpTextClasses(className?: string): string {
  return cn("text-sm text-secondary-500 mt-1", className)
}

/**
 * Generate navigation item classes
 */
export function getNavItemClasses(
  active: boolean = false,
  className?: string
): string {
  const baseClasses =
    "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200"

  const stateClasses = active
    ? "bg-primary-100 text-primary-700 border-r-2 border-primary-500"
    : "text-secondary-700 hover:bg-secondary-100 hover:text-secondary-900"

  return cn(baseClasses, stateClasses, className)
}

/**
 * Generate table classes
 */
export function getTableClasses(className?: string): string {
  return cn("min-w-full divide-y divide-secondary-200", className)
}

/**
 * Generate table header classes
 */
export function getTableHeaderClasses(className?: string): string {
  return cn(
    "px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider bg-secondary-50",
    className
  )
}

/**
 * Generate table cell classes
 */
export function getTableCellClasses(className?: string): string {
  return cn("px-6 py-4 whitespace-nowrap text-sm text-secondary-900", className)
}

/**
 * Animation classes
 */
export const animationClasses = {
  fadeIn: "animate-fade-in",
  slideUp: "animate-slide-up",
  slideDown: "animate-slide-down",
  scaleIn: "animate-scale-in",
  spin: "animate-spin",
  bounce: "animate-bounce-soft"
} as const

/**
 * Responsive classes
 */
export const responsiveClasses = {
  hideOnMobile: "hidden sm:block",
  showOnMobile: "block sm:hidden",
  mobileOnly: "sm:hidden",
  desktopOnly: "hidden sm:block"
} as const
