/**
 * Tiny translation layer. The English source text is the key; Spanish lives
 * in ./es. `{name}` placeholders are filled from the variables passed to t().
 */

import { es } from './es'

export type Language = 'es' | 'en'

let language: Language = 'es'

export function setLanguage(next: Language): void {
  language = next
}

export function getLanguage(): Language {
  return language
}

export function t(english: string, vars?: Record<string, string | number>): string {
  const text = language === 'en' ? english : (es[english] ?? english)
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole))
}
