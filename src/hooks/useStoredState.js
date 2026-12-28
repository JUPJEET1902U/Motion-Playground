import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Small localStorage-backed state hook. All keys live under the "mp.v2."
 * namespace so playground data never collides with other apps on the same
 * origin. Storage failures (private mode, quota) degrade to in-memory state.
 */
export const STORE_PREFIX = 'mp.v2.'

export function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(STORE_PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStore(key, value) {
  try {
    window.localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function useStoredState(key, initialValue) {
  const initialRef = useRef(initialValue)
  const [value, setValue] = useState(() => readStore(key, initialValue))
  const keyRef = useRef(key)

  useEffect(() => {
    if (keyRef.current !== key) {
      keyRef.current = key
      setValue(readStore(key, initialRef.current))
    }
  }, [key])

  const update = useCallback(
    (next) => {
      setValue((previous) => {
        const resolved = typeof next === 'function' ? next(previous) : next
        writeStore(keyRef.current, resolved)
        return resolved
      })
    },
    []
  )

  return [value, update]
}

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    setHydrated(true)
  }, [])
  return hydrated
}
