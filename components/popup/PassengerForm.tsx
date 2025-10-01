import { Plus, X } from "lucide-react"
import React, { useCallback } from "react"

import type { BerthPreference, Gender, Passenger } from "../../types"
import { cn, generateId } from "../../utils"

interface PassengerFormProps {
  passengers: Passenger[]
  onChange: (passengers: Passenger[]) => void
  errors?: Record<string, Record<string, string>>
  className?: string
}

interface PassengerCardProps {
  passenger: Passenger
  index: number
  onUpdate: (id: string, updates: Partial<Passenger>) => void
  onRemove: (id: string) => void
  canRemove: boolean
  errors?: Record<string, string>
}

const PassengerCard: React.FC<PassengerCardProps> = ({
  passenger,
  index,
  onUpdate,
  onRemove,
  canRemove,
  errors = {}
}) => (
  <div className="border border-gray-300 rounded-md p-3 space-y-3">
    <div className="flex items-center justify-between">
      <h4 className="text-sm font-medium text-gray-900">
        Passenger {index + 1}
      </h4>
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(passenger.id)}
          className="text-gray-400 hover:text-red-500 focus:outline-none"
          aria-label={`Remove passenger ${index + 1}`}>
          <X className="w-4 h-4" />
        </button>
      )}
    </div>

    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3">
        <div className="space-y-1">
          <label
            htmlFor={`name-${passenger.id}`}
            className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
            Full Name *
          </label>
          <input
            id={`name-${passenger.id}`}
            type="text"
            value={passenger.name || ""}
            onChange={(e) => onUpdate(passenger.id, { name: e.target.value })}
            placeholder="As per ID proof"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
            required
          />
          {errors.name && (
            <span className="text-xs text-red-500">{errors.name}</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor={`age-${passenger.id}`}
              className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
              Age *
            </label>
            <input
              id={`age-${passenger.id}`}
              type="number"
              value={passenger.age || ""}
              onChange={(e) =>
                onUpdate(passenger.id, { age: parseInt(e.target.value) || 0 })
              }
              min="1"
              max="120"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 text-sm"
              required
            />
            {errors.age && (
              <span className="text-xs text-red-500">{errors.age}</span>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`gender-${passenger.id}`}
              className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
              Gender *
            </label>
            <select
              id={`gender-${passenger.id}`}
              value={passenger.gender || ""}
              onChange={(e) =>
                onUpdate(passenger.id, { gender: e.target.value as Gender })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm"
              required>
              <option value="">Select Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="TRANSGENDER">Transgender</option>
            </select>
            {errors.gender && (
              <span className="text-xs text-red-500">{errors.gender}</span>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`berth-${passenger.id}`}
            className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
            Berth Preference
          </label>
          <select
            id={`berth-${passenger.id}`}
            value={passenger.berth || ""}
            onChange={(e) =>
              onUpdate(passenger.id, {
                berth: e.target.value as BerthPreference
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 bg-white text-sm">
            <option value="">No Preference</option>
            <option value="LOWER">Lower</option>
            <option value="MIDDLE">Middle</option>
            <option value="UPPER">Upper</option>
            <option value="SIDE_LOWER">Side Lower</option>
            <option value="SIDE_UPPER">Side Upper</option>
          </select>
          {errors.berth && (
            <span className="text-xs text-red-500">{errors.berth}</span>
          )}
        </div>
      </div>
    </div>
  </div>
)

/**
 * PassengerForm component for managing passenger information
 * Enhanced according to popup-page-specification.md
 */
export const PassengerForm: React.FC<PassengerFormProps> = ({
  passengers,
  onChange,
  errors = {},
  className
}) => {
  // Add new passenger
  const addPassenger = useCallback(() => {
    const newPassenger: Passenger = {
      id: generateId(),
      name: "",
      age: 0,
      gender: "" as Gender,
      berth: "" as BerthPreference,
      nationality: "IN",
      isChild: false,
      isPrimaryPassenger: passengers.length === 0
    }

    onChange([...passengers, newPassenger])
  }, [passengers, onChange])

  // Remove passenger
  const removePassenger = useCallback(
    (passengerId: string) => {
      const updatedPassengers = passengers.filter((p) => p.id !== passengerId)
      onChange(updatedPassengers)
    },
    [passengers, onChange]
  )

  // Update passenger field
  const updatePassenger = useCallback(
    (passengerId: string, updates: Partial<Passenger>) => {
      const updatedPassengers = passengers.map((passenger) => {
        if (passenger.id === passengerId) {
          return { ...passenger, ...updates }
        }
        return passenger
      })

      onChange(updatedPassengers)
    },
    [passengers, onChange]
  )

  // Ensure at least one passenger exists
  React.useEffect(() => {
    if (passengers.length === 0) {
      addPassenger()
    }
  }, [passengers.length, addPassenger])

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Passenger Details</h3>
        <button
          type="button"
          onClick={addPassenger}
          disabled={passengers.length >= 6}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed">
          <Plus className="w-3 h-3 mr-1" />
          Add Passenger
        </button>
      </div>

      <div className="space-y-3">
        {passengers.map((passenger, index) => (
          <PassengerCard
            key={passenger.id}
            passenger={passenger}
            index={index}
            onUpdate={updatePassenger}
            onRemove={removePassenger}
            canRemove={passengers.length > 1}
            errors={errors[passenger.id]}
          />
        ))}
      </div>

      {passengers.length === 0 && (
        <div className="text-center py-4 text-gray-500 text-sm">
          No passengers added. Click "Add Passenger" to get started.
        </div>
      )}
    </div>
  )
}
