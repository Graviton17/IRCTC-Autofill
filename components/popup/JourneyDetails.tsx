import { ArrowRight, Calendar, MapPin, RotateCcw } from "lucide-react"
import React, { useCallback, useEffect, useState } from "react"

import { useDebounce } from "../../hooks"
import type {
  JourneyDetails,
  QuotaType,
  SelectOption,
  Station,
  StationData,
  TrainClass
} from "../../types"
import { POPULAR_STATIONS } from "../../types/stations"
import {
  cn,
  formatDate,
  getMaxDate,
  getMinDate,
  searchStations
} from "../../utils"
import { Button, Dropdown, Input, LoadingSpinner } from "../common"

interface JourneyFormProps {
  value: Partial<JourneyDetails>
  onChange: (journey: Partial<JourneyDetails>) => void
  errors?: Record<string, string>
  className?: string
}

// Helper functions for date validation
const getTodayDate = (): string => {
  return new Date().toISOString().split("T")[0]
}

const getMaxBookingDate = (): string => {
  const today = new Date()
  const maxDate = new Date(today.getTime() + 120 * 24 * 60 * 60 * 1000) // 120 days from today
  return maxDate.toISOString().split("T")[0]
}

/**
 * JourneyForm component for journey details form
 * Enhanced according to popup-page-specification.md
 */
export const JourneyForm: React.FC<JourneyFormProps> = ({
  value,
  onChange,
  errors = {},
  className
}) => {
  const [fromSearchTerm, setFromSearchTerm] = useState("")
  const [toSearchTerm, setToSearchTerm] = useState("")
  const [fromStations, setFromStations] = useState<Station[]>([])
  const [toStations, setToStations] = useState<Station[]>([])
  const [isSearchingFrom, setIsSearchingFrom] = useState(false)
  const [isSearchingTo, setIsSearchingTo] = useState(false)

  // Debounce search terms
  const debouncedFromSearch = useDebounce(fromSearchTerm, 300)
  const debouncedToSearch = useDebounce(toSearchTerm, 300)

  // Train class options as per specification
  const classOptions: SelectOption[] = [
    { value: "SL", label: "Sleeper (SL)" },
    { value: "3A", label: "AC 3 Tier (3A)" },
    { value: "2A", label: "AC 2 Tier (2A)" },
    { value: "1A", label: "AC First Class (1A)" },
    { value: "CC", label: "Chair Car (CC)" },
    { value: "EC", label: "Executive Chair Car (EC)" }
  ]

  // Quota options as per specification
  const quotaOptions: SelectOption[] = [
    { value: "GENERAL", label: "General" },
    { value: "LADIES", label: "Ladies" },
    { value: "LOWER_BERTH", label: "Lower Berth" },
    { value: "PERSON_WITH_DISABILITY", label: "Person with Disability" },
    { value: "SENIOR_CITIZEN", label: "Senior Citizen" },
    { value: "TATKAL", label: "Tatkal" },
    { value: "PREMIUM_TATKAL", label: "Premium Tatkal" }
  ]

  // Search stations effect - simplified to avoid TypeScript errors
  useEffect(() => {
    if (debouncedFromSearch.length >= 2) {
      setIsSearchingFrom(true)
      // Simplified search without complex typing
      const filteredStations = POPULAR_STATIONS.filter(
        (station) =>
          station.name
            .toLowerCase()
            .includes(debouncedFromSearch.toLowerCase()) ||
          station.code.toLowerCase().includes(debouncedFromSearch.toLowerCase())
      ).slice(0, 10)

      setFromStations(
        filteredStations.map((station) => ({
          code: station.code,
          name: station.name
        }))
      )
      setIsSearchingFrom(false)
    } else {
      setFromStations(
        POPULAR_STATIONS.slice(0, 5).map((s) => ({
          code: s.code,
          name: s.name
        }))
      )
    }
  }, [debouncedFromSearch])

  useEffect(() => {
    if (debouncedToSearch.length >= 2) {
      setIsSearchingTo(true)
      // Simplified search without complex typing
      const filteredStations = POPULAR_STATIONS.filter(
        (station) =>
          station.name
            .toLowerCase()
            .includes(debouncedToSearch.toLowerCase()) ||
          station.code.toLowerCase().includes(debouncedToSearch.toLowerCase())
      ).slice(0, 10)

      setToStations(
        filteredStations.map((station) => ({
          code: station.code,
          name: station.name
        }))
      )
      setIsSearchingTo(false)
    } else {
      setToStations(
        POPULAR_STATIONS.slice(0, 5).map((s) => ({
          code: s.code,
          name: s.name
        }))
      )
    }
  }, [debouncedToSearch])

  // Handle field updates
  const updateField = useCallback(
    (field: keyof JourneyDetails, fieldValue: any) => {
      onChange({ ...value, [field]: fieldValue })
    },
    [value, onChange]
  )

  // Handle station selection
  const handleFromStationSelect = (stationCode: string) => {
    const station = fromStations.find((s) => s.code === stationCode)
    if (station) {
      updateField("from", station)
      setFromSearchTerm("")
    }
  }

  const handleToStationSelect = (stationCode: string) => {
    const station = toStations.find((s) => s.code === stationCode)
    if (station) {
      updateField("to", station)
      setToSearchTerm("")
    }
  }

  // Convert stations to dropdown options
  const fromStationOptions: SelectOption[] = fromStations.map((station) => ({
    value: station.code,
    label: `${station.name} (${station.code})`
  }))

  const toStationOptions: SelectOption[] = toStations.map((station) => ({
    value: station.code,
    label: `${station.name} (${station.code})`
  }))

  return (
    <div className={cn("space-y-4", className)}>
      {/* From Station */}
      <div className="space-y-2">
        <label
          htmlFor="from-station"
          className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
          From Station *
        </label>
        <input
          id="from-station"
          type="text"
          value={value.from?.code || ""}
          onChange={(e) => {
            const code = e.target.value.toUpperCase()
            updateField("from", { code, name: "" })
          }}
          placeholder="Station code (e.g., NDLS)"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm uppercase"
          pattern="[A-Z]{2,5}"
          maxLength={5}
          required
        />
        {errors.from && (
          <span className="text-xs text-red-500">{errors.from}</span>
        )}
        <p className="text-xs text-gray-500">Enter 2-5 letter station code</p>
      </div>

      {/* To Station */}
      <div className="space-y-2">
        <label
          htmlFor="to-station"
          className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
          To Station *
        </label>
        <input
          id="to-station"
          type="text"
          value={value.to?.code || ""}
          onChange={(e) => {
            const code = e.target.value.toUpperCase()
            updateField("to", { code, name: "" })
          }}
          placeholder="Station code (e.g., BSB)"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm uppercase"
          pattern="[A-Z]{2,5}"
          maxLength={5}
          required
        />
        {errors.to && <span className="text-xs text-red-500">{errors.to}</span>}
        <p className="text-xs text-gray-500">Enter 2-5 letter station code</p>
      </div>

      {/* Journey Date */}
      <div className="space-y-2">
        <label
          htmlFor="journey-date"
          className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
          Journey Date *
        </label>
        <input
          id="journey-date"
          type="date"
          value={value.departureDate || ""}
          onChange={(e) => updateField("departureDate", e.target.value)}
          min={getTodayDate()}
          max={getMaxBookingDate()}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
          required
        />
        {errors.departureDate && (
          <span className="text-xs text-red-500">{errors.departureDate}</span>
        )}
      </div>

      {/* Train Class */}
      <div className="space-y-2">
        <label
          htmlFor="train-class"
          className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
          Class *
        </label>
        <select
          id="train-class"
          value={value.journeyClass || ""}
          onChange={(e) =>
            updateField("journeyClass", e.target.value as TrainClass)
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm"
          required>
          <option value="">Select Class</option>
          {classOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.journeyClass && (
          <span className="text-xs text-red-500">{errors.journeyClass}</span>
        )}
      </div>

      {/* Quota Selection */}
      <div className="space-y-2">
        <label
          htmlFor="quota"
          className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
          Quota *
        </label>
        <select
          id="quota"
          value={value.quota || ""}
          onChange={(e) => updateField("quota", e.target.value as QuotaType)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm"
          required>
          <option value="">Select Quota</option>
          {quotaOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.quota && (
          <span className="text-xs text-red-500">{errors.quota}</span>
        )}
      </div>
    </div>
  )
}
