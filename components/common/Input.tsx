import { AlertCircle } from "lucide-react"
import React, { forwardRef } from "react"

import type { InputProps } from "../../types"
import {
  cn,
  getErrorTextClasses,
  getFormLabelClasses,
  getHelpTextClasses,
  getInputClasses
} from "../../utils/classNames"

interface ExtendedInputProps extends InputProps {
  label?: string
  helpText?: string
  required?: boolean
  id?: string
  name?: string
}

/**
 * Reusable Input component with label, error, and help text support
 */
export const Input = forwardRef<
  HTMLInputElement,
  ExtendedInputProps & React.InputHTMLAttributes<HTMLInputElement>
>(
  (
    {
      type = "text",
      value,
      onChange,
      placeholder,
      disabled = false,
      error,
      required = false,
      label,
      helpText,
      className,
      id,
      name,
      ...props
    },
    ref
  ) => {
    const inputId =
      id || name || `input-${Math.random().toString(36).substr(2, 9)}`
    const hasError = !!error
    const ariaInvalid = hasError ? "true" : "false"

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(event.target.value)
      }
    }

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className={getFormLabelClasses(required)}>
            {label}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={type}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            className={getInputClasses(hasError, disabled, className)}
            aria-invalid={ariaInvalid}
            aria-describedby={
              error
                ? `${inputId}-error`
                : helpText
                  ? `${inputId}-help`
                  : undefined
            }
            {...props}
          />

          {hasError && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <AlertCircle className="h-5 w-5 text-error-500" />
            </div>
          )}
        </div>

        {error && (
          <p id={`${inputId}-error`} className={getErrorTextClasses()}>
            {error}
          </p>
        )}

        {helpText && !error && (
          <p id={`${inputId}-help`} className={getHelpTextClasses()}>
            {helpText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = "Input"
