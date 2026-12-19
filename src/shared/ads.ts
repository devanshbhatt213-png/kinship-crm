// Helpers for the optional Google AdSense integration. The browser bundle and
// the build scripts share these checks so the page tag, ads.txt and the ad
// slot all agree on what a valid publisher and slot id look like.

export const ADS_CONSENT_STORAGE_KEY = 'kinship-ads-consent-v1'
export const ADSENSE_CERTIFICATION_AUTHORITY = 'f08c47fec0942fa0'

/** Accepts "ca-pub-" plus 16 digits and returns it trimmed, or returns "". */
export function normalizeAdClient(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  return /^ca-pub-\d{16}$/.test(trimmed) ? trimmed : ''
}

/** Ad unit slot id: 6 to 20 digits, or "". */
export function normalizeAdSlot(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  return /^\d{6,20}$/.test(trimmed) ? trimmed : ''
}

/** "ca-pub-1234567890123456" -> "pub-1234567890123456", or "". */
export function adsensePublisherId(client: unknown): string {
  const normalized = normalizeAdClient(client)
  return normalized ? normalized.replace(/^ca-/, '') : ''
}

/** The ads.txt record for the publisher, or "" when the client id is invalid. */
export function adsTxtLine(client: unknown): string {
  const publisher = adsensePublisherId(client)
  return publisher ? `google.com, ${publisher}, DIRECT, ${ADSENSE_CERTIFICATION_AUTHORITY}\n` : ''
}
