import { Loader2 } from "lucide-react"
import React from "react"

import type { ButtonProps } from "../../types"
import { getButtonClasses } from "../../utils/classNames"

/**
 * Reusable Button component with multiple variants and loading state
 */
export const Button: React.FC<
  ButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  onClick,
  className,
  children,
  type = "button",
  ...props
}) => {
  const isDisabled = disabled || loading

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDisabled && onClick) {
      onClick()
    }
  }

  return (
    <button
      type={type}
      className={getButtonClasses(
        variant,
        size,
        isDisabled,
        loading,
        className
      )}
      disabled={isDisabled}
      onClick={handleClick}
      {...props}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}

// Specific button variants for common use cases
export const PrimaryButton: React.FC<
  Omit<ButtonProps, "variant"> & React.ButtonHTMLAttributes<HTMLButtonElement>
> = (props) => <Button variant="primary" {...props} />

export const SecondaryButton: React.FC<
  Omit<ButtonProps, "variant"> & React.ButtonHTMLAttributes<HTMLButtonElement>
> = (props) => <Button variant="secondary" {...props} />

export const OutlineButton: React.FC<
  Omit<ButtonProps, "variant"> & React.ButtonHTMLAttributes<HTMLButtonElement>
> = (props) => <Button variant="outline" {...props} />

export const GhostButton: React.FC<
  Omit<ButtonProps, "variant"> & React.ButtonHTMLAttributes<HTMLButtonElement>
> = (props) => <Button variant="ghost" {...props} />

export const DangerButton: React.FC<
  Omit<ButtonProps, "variant"> & React.ButtonHTMLAttributes<HTMLButtonElement>
> = (props) => <Button variant="danger" {...props} />
