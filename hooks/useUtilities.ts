import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Hook for managing local storage with Plasmo Storage
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get from local storage on mount
    try {
      const item = localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
    } finally {
      setLoading(false)
    }
  }, [key])

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        // Allow value to be a function so we have the same API as useState
        const valueToStore =
          value instanceof Function ? value(storedValue) : value
        setStoredValue(valueToStore)
        localStorage.setItem(key, JSON.stringify(valueToStore))
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error)
      }
    },
    [key, storedValue]
  )

  return [storedValue, setValue, loading] as const
}

/**
 * Hook for debouncing values
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

/**
 * Hook for managing async operations
 */
export function useAsync<T>() {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async (asyncFunction: () => Promise<T>) => {
    try {
      setLoading(true)
      setError(null)
      const result = await asyncFunction()
      setData(result)
      return result
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred"
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setLoading(false)
  }, [])

  return { data, loading, error, execute, reset }
}

/**
 * Hook for managing previous value
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>()
  useEffect(() => {
    ref.current = value
  })
  return ref.current
}

/**
 * Hook for managing form state
 */
export function useForm<T extends Record<string, any>>(initialState: T) {
  const [values, setValues] = useState<T>(initialState)
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})
  const [touched, setTouchedState] = useState<
    Partial<Record<keyof T, boolean>>
  >({})

  const setValue = useCallback(
    (name: keyof T, value: any) => {
      setValues((prev) => ({ ...prev, [name]: value }))

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }))
      }
    },
    [errors]
  )

  const setError = useCallback((name: keyof T, error: string) => {
    setErrors((prev) => ({ ...prev, [name]: error }))
  }, [])

  const setTouched = useCallback((name: keyof T, isTouched: boolean = true) => {
    setTouchedState((prev) => ({ ...prev, [name]: isTouched }))
  }, [])

  const handleChange = useCallback(
    (name: keyof T) =>
      (
        event: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
      ) => {
        setValue(name, event.target.value)
      },
    [setValue]
  )

  const handleBlur = useCallback(
    (name: keyof T) => () => {
      setTouchedState((prev) => ({ ...prev, [name]: true }))
    },
    []
  )

  const reset = useCallback(() => {
    setValues(initialState)
    setErrors({})
    setTouchedState({})
  }, [initialState])

  const isValid = Object.keys(errors).length === 0
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialState)

  return {
    values,
    errors,
    touched,
    setValue,
    setError,
    setTouched: setTouched,
    handleChange,
    handleBlur,
    reset,
    isValid,
    isDirty
  }
}

/**
 * Hook for managing modal state
 */
export function useModal() {
  const [isOpen, setIsOpen] = useState(false)

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((prev) => !prev), [])

  return { isOpen, open, close, toggle }
}

/**
 * Hook for managing loading states
 */
export function useLoading(initialState: boolean = false) {
  const [loading, setLoading] = useState(initialState)

  const startLoading = useCallback(() => setLoading(true), [])
  const stopLoading = useCallback(() => setLoading(false), [])

  const withLoading = useCallback(
    async <T>(asyncFunction: () => Promise<T>): Promise<T> => {
      startLoading()
      try {
        return await asyncFunction()
      } finally {
        stopLoading()
      }
    },
    [startLoading, stopLoading]
  )

  return { loading, startLoading, stopLoading, withLoading }
}

/**
 * Hook for managing notifications
 */
export interface Notification {
  id: string
  type: "success" | "error" | "warning" | "info"
  title: string
  message?: string
  duration?: number
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const addNotification = useCallback(
    (notification: Omit<Notification, "id">) => {
      const id = Date.now().toString()
      const newNotification: Notification = { ...notification, id }

      setNotifications((prev) => [...prev, newNotification])

      // Auto remove after duration
      if (notification.duration !== 0) {
        setTimeout(() => {
          removeNotification(id)
        }, notification.duration || 5000)
      }

      return id
    },
    []
  )

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const success = useCallback(
    (title: string, message?: string, duration?: number) => {
      return addNotification({ type: "success", title, message, duration })
    },
    [addNotification]
  )

  const error = useCallback(
    (title: string, message?: string, duration?: number) => {
      return addNotification({ type: "error", title, message, duration })
    },
    [addNotification]
  )

  const warning = useCallback(
    (title: string, message?: string, duration?: number) => {
      return addNotification({ type: "warning", title, message, duration })
    },
    [addNotification]
  )

  const info = useCallback(
    (title: string, message?: string, duration?: number) => {
      return addNotification({ type: "info", title, message, duration })
    },
    [addNotification]
  )

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    success,
    error,
    warning,
    info
  }
}

/**
 * Hook for managing copy to clipboard
 */
export function useClipboard() {
  const [copied, setCopied] = useState(false)

  const copy = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      return true
    } catch (err) {
      console.error("Failed to copy to clipboard:", err)
      return false
    }
  }, [])

  return { copied, copy }
}
