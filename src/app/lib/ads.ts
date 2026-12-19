import { normalizeAdClient, normalizeAdSlot } from '../../shared/ads'

// Build-time ad settings. Vite only exposes variables that start with VITE_.
// When either value is missing the ad slot does not render and no ad script
// is ever loaded.
const env = import.meta.env as unknown as Record<string, unknown>

export const ADSENSE_CLIENT = normalizeAdClient(env.VITE_ADSENSE_CLIENT)
export const ADSENSE_SLOT = normalizeAdSlot(env.VITE_ADSENSE_SLOT)
export const adsConfigured = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT)
