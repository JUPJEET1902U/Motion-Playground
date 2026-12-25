import { useSyncExternalStore } from 'react'
import { getQuality, subscribeQuality } from '../graphics/quality.js'

/**
 * Subscribes a component to the adaptive graphics-quality tier.
 * Returns the current profile ({ tier, label, dpr, geometry, particles, ... }).
 */
export function useGraphicsQuality() {
  return useSyncExternalStore(subscribeQuality, getQuality, getQuality)
}
