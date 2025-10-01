import React, { createContext, useContext, useEffect, useReducer } from "react"

import { useProfiles, useSettings } from "../hooks"
import type { AppSettings, JourneyDetails, Passenger, Profile } from "../types"

// State interface for global app state
interface AppState {
  currentProfileId: string | null
  selectedProfile: Profile | null
  journeyData: Partial<JourneyDetails>
  passengers: Passenger[]
  profiles: Profile[]
  settings: AppSettings
  loading: boolean
  error: string | null
  hasUnsavedChanges: boolean
}

// Action types for state management
type AppAction =
  | { type: "SET_CURRENT_PROFILE"; payload: string | null }
  | { type: "SET_SELECTED_PROFILE"; payload: Profile | null }
  | { type: "SET_JOURNEY_DATA"; payload: Partial<JourneyDetails> }
  | { type: "SET_PASSENGERS"; payload: Passenger[] }
  | { type: "SET_PROFILES"; payload: Profile[] }
  | { type: "SET_SETTINGS"; payload: AppSettings }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_UNSAVED_CHANGES"; payload: boolean }
  | { type: "RESET_FORM_DATA" }
  | { type: "LOAD_PROFILE_DATA"; payload: Profile }

// Initial state
const initialState: AppState = {
  currentProfileId: null,
  selectedProfile: null,
  journeyData: {},
  passengers: [],
  profiles: [],
  settings: {} as AppSettings,
  loading: false,
  error: null,
  hasUnsavedChanges: false
}

// Reducer function
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_CURRENT_PROFILE":
      return {
        ...state,
        currentProfileId: action.payload,
        selectedProfile: action.payload
          ? state.profiles.find((p) => p.id === action.payload) || null
          : null
      }

    case "SET_SELECTED_PROFILE":
      return {
        ...state,
        selectedProfile: action.payload,
        currentProfileId: action.payload?.id || null
      }

    case "SET_JOURNEY_DATA":
      return {
        ...state,
        journeyData: action.payload,
        hasUnsavedChanges: true
      }

    case "SET_PASSENGERS":
      return {
        ...state,
        passengers: action.payload,
        hasUnsavedChanges: true
      }

    case "SET_PROFILES":
      const updatedSelectedProfile = action.payload.find(
        (p) => p.id === state.currentProfileId
      )
      return {
        ...state,
        profiles: action.payload,
        selectedProfile: updatedSelectedProfile || state.selectedProfile
      }

    case "SET_SETTINGS":
      return {
        ...state,
        settings: action.payload
      }

    case "SET_LOADING":
      return {
        ...state,
        loading: action.payload
      }

    case "SET_ERROR":
      return {
        ...state,
        error: action.payload
      }

    case "SET_UNSAVED_CHANGES":
      return {
        ...state,
        hasUnsavedChanges: action.payload
      }

    case "RESET_FORM_DATA":
      return {
        ...state,
        journeyData: {},
        passengers: [],
        hasUnsavedChanges: false,
        error: null
      }

    case "LOAD_PROFILE_DATA":
      return {
        ...state,
        journeyData: action.payload.journey || {},
        passengers: action.payload.passengers || [],
        currentProfileId: action.payload.id,
        selectedProfile: action.payload,
        hasUnsavedChanges: false
      }

    default:
      return state
  }
}

// Context interface
interface AppContextType {
  state: AppState
  actions: {
    setCurrentProfile: (profileId: string | null) => void
    setSelectedProfile: (profile: Profile | null) => void
    setJourneyData: (data: Partial<JourneyDetails>) => void
    setPassengers: (passengers: Passenger[]) => void
    setProfiles: (profiles: Profile[]) => void
    setSettings: (settings: AppSettings) => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    setUnsavedChanges: (hasChanges: boolean) => void
    resetFormData: () => void
    loadProfileData: (profile: Profile) => void
    refreshData: () => Promise<void>
  }
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined)

// Provider component
interface AppProviderProps {
  children: React.ReactNode
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const { profiles, loading: profilesLoading, refreshProfiles } = useProfiles()
  const { settings, loading: settingsLoading, refreshSettings } = useSettings()

  // Sync external data with global state
  useEffect(() => {
    dispatch({ type: "SET_PROFILES", payload: profiles })
  }, [profiles])

  useEffect(() => {
    if (Object.keys(settings).length > 0) {
      dispatch({ type: "SET_SETTINGS", payload: settings })
    }
  }, [settings])

  useEffect(() => {
    dispatch({
      type: "SET_LOADING",
      payload: profilesLoading || settingsLoading
    })
  }, [profilesLoading, settingsLoading])

  // Action creators
  const actions = {
    setCurrentProfile: (profileId: string | null) => {
      dispatch({ type: "SET_CURRENT_PROFILE", payload: profileId })
    },

    setSelectedProfile: (profile: Profile | null) => {
      dispatch({ type: "SET_SELECTED_PROFILE", payload: profile })
    },

    setJourneyData: (data: Partial<JourneyDetails>) => {
      dispatch({ type: "SET_JOURNEY_DATA", payload: data })
    },

    setPassengers: (passengers: Passenger[]) => {
      dispatch({ type: "SET_PASSENGERS", payload: passengers })
    },

    setProfiles: (profiles: Profile[]) => {
      dispatch({ type: "SET_PROFILES", payload: profiles })
    },

    setSettings: (settings: AppSettings) => {
      dispatch({ type: "SET_SETTINGS", payload: settings })
    },

    setLoading: (loading: boolean) => {
      dispatch({ type: "SET_LOADING", payload: loading })
    },

    setError: (error: string | null) => {
      dispatch({ type: "SET_ERROR", payload: error })
    },

    setUnsavedChanges: (hasChanges: boolean) => {
      dispatch({ type: "SET_UNSAVED_CHANGES", payload: hasChanges })
    },

    resetFormData: () => {
      dispatch({ type: "RESET_FORM_DATA" })
    },

    loadProfileData: (profile: Profile) => {
      dispatch({ type: "LOAD_PROFILE_DATA", payload: profile })
    },

    refreshData: async () => {
      await Promise.all([refreshProfiles(), refreshSettings()])
    }
  }

  const contextValue: AppContextType = {
    state,
    actions
  }

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  )
}

// Hook to use the app context
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider")
  }
  return context
}

// Utility hooks for specific parts of the state
export const useCurrentProfile = () => {
  const { state, actions } = useAppContext()
  return {
    currentProfile: state.selectedProfile,
    currentProfileId: state.currentProfileId,
    setCurrentProfile: actions.setCurrentProfile,
    loadProfileData: actions.loadProfileData
  }
}

export const useFormData = () => {
  const { state, actions } = useAppContext()
  return {
    journeyData: state.journeyData,
    passengers: state.passengers,
    hasUnsavedChanges: state.hasUnsavedChanges,
    setJourneyData: actions.setJourneyData,
    setPassengers: actions.setPassengers,
    resetFormData: actions.resetFormData,
    setUnsavedChanges: actions.setUnsavedChanges
  }
}

export const useGlobalState = () => {
  const { state, actions } = useAppContext()
  return {
    profiles: state.profiles,
    settings: state.settings,
    loading: state.loading,
    error: state.error,
    setError: actions.setError,
    refreshData: actions.refreshData
  }
}
