import { expect, test } from 'bun:test'

import { ADS_CONSENT_STORAGE_KEY, adsTxtLine, adsensePublisherId, normalizeAdClient, normalizeAdSlot } from '../src/shared/ads'

test('AdSense client ids are accepted only in the ca-pub-16-digit form', () => {
  expect(normalizeAdClient('ca-pub-1234567890123456')).toBe('ca-pub-1234567890123456')
  expect(normalizeAdClient('  ca-pub-1234567890123456  ')).toBe('ca-pub-1234567890123456')
  expect(normalizeAdClient('pub-1234567890123456')).toBe('')
  expect(normalizeAdClient('ca-pub-123')).toBe('')
  expect(normalizeAdClient('ca-pub-12345678901234567')).toBe('')
  expect(normalizeAdClient('ca-pub-123456789012345x')).toBe('')
  expect(normalizeAdClient('')).toBe('')
  expect(normalizeAdClient(undefined)).toBe('')
  expect(normalizeAdClient(42)).toBe('')
})

test('Ad slot ids are digits only', () => {
  expect(normalizeAdSlot('1234567890')).toBe('1234567890')
  expect(normalizeAdSlot(' 123456 ')).toBe('123456')
  expect(normalizeAdSlot('12345')).toBe('')
  expect(normalizeAdSlot('12345abc90')).toBe('')
  expect(normalizeAdSlot('')).toBe('')
  expect(normalizeAdSlot(null)).toBe('')
})

test('ads.txt lists the publisher behind the client id', () => {
  expect(adsensePublisherId('ca-pub-1234567890123456')).toBe('pub-1234567890123456')
  expect(adsensePublisherId('not-a-client')).toBe('')
  expect(adsTxtLine('ca-pub-1234567890123456')).toBe('google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n')
  expect(adsTxtLine('')).toBe('')
})

test('the ad consent storage key is stable', () => {
  expect(ADS_CONSENT_STORAGE_KEY).toBe('kinship-ads-consent-v1')
})
