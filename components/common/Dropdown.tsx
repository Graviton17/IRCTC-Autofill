import { Check, ChevronDown } from "lucide-react"
import React, { useEffect, useRef, useState } from "react"

import type { DropdownProps, SelectOption } from "../../types"
import {
  cn,
  getErrorTextClasses,
  getFormLabelClasses,
  getHelpTextClasses,
  getSelectClasses
} from "../../utils/classNames"

interface ExtendedDropdownProps extends DropdownProps {
  label?: string
  helpText?: string
  required?: boolean
  id?: string
  name?: string
}

/**
 * Custom Dropdown component with search functionality
 */
export const Dropdown: React.FC<ExtendedDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  disabled = false,
  error,
  label,
  helpText,
  required = false,
  className,
  id,
  name
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const dropdownId =
    id || name || `dropdown-${Math.random().toString(36).substr(2, 9)}`
  const hasError = !!error
  const ariaExpanded = isOpen ? "true" : "false"
  const ariaInvalid = hasError ? "true" : "false"

  // Filter options based on search term
  const filteredOptions = options.filter(
    (option) =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      option.value.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Get selected option label
  const selectedOption = options.find((option) => option.value === value)
  const displayValue = selectedOption ? selectedOption.label : ""

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setSearchTerm("")
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Handle option selection
  const handleSelect = (optionValue: string) => {
    onChange(optionValue)
    setIsOpen(false)
    setSearchTerm("")
  }

  // Handle dropdown toggle
  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) {
        setTimeout(() => inputRef.current?.focus(), 100)
      }
    }
  }

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault()
        if (!isOpen) {
          setIsOpen(true)
        } else if (filteredOptions.length === 1) {
          handleSelect(filteredOptions[0].value)
        }
        break
      case "Escape":
        setIsOpen(false)
        setSearchTerm("")
        break
      case "ArrowDown":
        event.preventDefault()
        if (!isOpen) {
          setIsOpen(true)
        }
        break
    }
  }

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={dropdownId} className={getFormLabelClasses(required)}>
          {label}
        </label>
      )}

      <div ref={dropdownRef} className="relative">
        <button
          id={dropdownId}
          type="button"
          className={cn(
            getSelectClasses(hasError, disabled),
            "flex items-center justify-between",
            className
          )}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={ariaExpanded}
          aria-invalid={ariaInvalid}
          aria-describedby={
            error
              ? `${dropdownId}-error`
              : helpText
                ? `${dropdownId}-help`
                : undefined
          }>
          <span
            className={cn("truncate", !displayValue && "text-secondary-500")}>
            {displayValue || placeholder}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-secondary-400 transition-transform duration-200",
              isOpen && "transform rotate-180"
            )}
          />
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-secondary-300 rounded-lg shadow-large max-h-60 overflow-hidden">
            {/* Search input */}
            <div className="p-2 border-b border-secondary-200">
              <input
                ref={inputRef}
                type="text"
                placeholder="Search options..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-1 text-sm border border-secondary-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Options list */}
            <div
              className="overflow-y-auto max-h-48"
              role="listbox"
              aria-label="Options list">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const ariaSelected = option.value === value ? "true" : "false"
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "w-full px-3 py-2 text-left text-sm hover:bg-secondary-50 focus:bg-secondary-50 focus:outline-none flex items-center justify-between",
                        option.value === value &&
                          "bg-primary-50 text-primary-700",
                        option.disabled && "opacity-50 cursor-not-allowed"
                      )}
                      onClick={() =>
                        !option.disabled && handleSelect(option.value)
                      }
                      disabled={option.disabled}
                      role="option"
                      aria-selected={ariaSelected}>
                      <span className="truncate">{option.label}</span>
                      {option.value === value && (
                        <Check className="h-4 w-4 text-primary-600" />
                      )}
                    </button>
                  )
                })
              ) : (
                <div className="px-3 py-2 text-sm text-secondary-500 text-center">
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <p id={`${dropdownId}-error`} className={getErrorTextClasses()}>
          {error}
        </p>
      )}

      {helpText && !error && (
        <p id={`${dropdownId}-help`} className={getHelpTextClasses()}>
          {helpText}
        </p>
      )}
    </div>
  )
}
