import React from "react"

import { cn, getCardClasses } from "../../utils/classNames"

interface CardProps {
  children: React.ReactNode
  elevated?: boolean
  className?: string
  onClick?: () => void
}

interface CardHeaderProps {
  children: React.ReactNode
  className?: string
}

interface CardBodyProps {
  children: React.ReactNode
  className?: string
}

interface CardFooterProps {
  children: React.ReactNode
  className?: string
}

/**
 * Card component with header, body, and footer sections
 */
const CardBase: React.FC<CardProps> = ({
  children,
  elevated = false,
  className,
  onClick
}) => {
  const Component = onClick ? "button" : "div"

  return (
    <Component
      className={cn(
        getCardClasses(elevated, className),
        onClick &&
          "cursor-pointer hover:shadow-medium transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
      )}
      onClick={onClick}>
      {children}
    </Component>
  )
}

/**
 * Card Header component
 */
export const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  className
}) => {
  return (
    <div className={cn("px-6 py-4 border-b border-secondary-200", className)}>
      {children}
    </div>
  )
}

/**
 * Card Body component
 */
export const CardBody: React.FC<CardBodyProps> = ({ children, className }) => {
  return <div className={cn("px-6 py-4", className)}>{children}</div>
}

/**
 * Card Footer component
 */
export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className
}) => {
  return (
    <div
      className={cn(
        "px-6 py-4 border-t border-secondary-200 bg-secondary-50",
        className
      )}>
      {children}
    </div>
  )
}

// Compound component pattern
type CardType = typeof CardBase & {
  Header: typeof CardHeader
  Body: typeof CardBody
  Footer: typeof CardFooter
}

const CardWithSubcomponents = CardBase as CardType
CardWithSubcomponents.Header = CardHeader
CardWithSubcomponents.Body = CardBody
CardWithSubcomponents.Footer = CardFooter

export { CardWithSubcomponents as Card }
