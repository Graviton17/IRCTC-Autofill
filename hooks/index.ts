// Export all hooks from a central location

export { useProfiles } from "./useProfiles"
export { useSettings } from "./useSettings"
export { useAutofill } from "./useAutofill"
export {
  useLocalStorage,
  useDebounce,
  useAsync,
  usePrevious,
  useForm,
  useModal,
  useLoading,
  useNotifications,
  useClipboard
} from "./useUtilities"
export { useValidation, fieldValidators } from "./useValidation"
export * from "./useUtilities"

// Re-export commonly used hooks
export type { Notification } from "./useUtilities"
