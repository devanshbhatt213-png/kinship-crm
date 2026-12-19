// A legal document is plain structured text. Each section has a stable id for
// the table of contents. A body item is either a paragraph (string, with
// [link](url) and **bold** support) or a bullet list (string[]).

export type LegalBodyItem = string | string[]

export interface LegalSection {
  id: string
  heading: string
  body: LegalBodyItem[]
}

export interface LegalDocument {
  slug: string
  title: string
  shortTitle: string
  icon: 'privacy' | 'terms' | 'cookies' | 'use' | 'security' | 'dpa' | 'notice'
  summary: string
  plain: string
  sections: LegalSection[]
}
