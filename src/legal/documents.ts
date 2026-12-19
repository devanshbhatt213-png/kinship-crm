import { acceptableUse } from './acceptable-use'
import { cookies } from './cookies'
import { dpa } from './dpa'
import { legalNotice } from './legal-notice'
import { privacy } from './privacy'
import { security } from './security'
import { terms } from './terms'
import type { LegalDocument } from './types'

export type { LegalBodyItem, LegalDocument, LegalSection } from './types'

export const LEGAL_DOCS: LegalDocument[] = [privacy, terms, cookies, acceptableUse, security, dpa, legalNotice]

export function getLegalDoc(slug: string | undefined): LegalDocument | undefined {
  return LEGAL_DOCS.find((doc) => doc.slug === slug)
}
