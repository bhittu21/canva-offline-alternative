import type { Language } from '@shared/i18n'
import { es } from '@shared/i18n/es'

/**
 * Updates the text already on screen when the language changes, without
 * remounting React. Later re-renders read t() again and stay consistent.
 */

interface Tables {
  exact: Map<string, string>
  patterns: { re: RegExp; make: (values: string[]) => string; weight: number }[]
}

const PLACEHOLDER = /\{(\w+)\}/g
const ATTRIBUTES = ['title', 'placeholder', 'aria-label', 'data-tip', 'alt']
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'CODE', 'PRE'])
const cache = new Map<Language, Tables>()

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function tablesFor(to: Language): Tables {
  const cached = cache.get(to)
  if (cached) return cached
  const exact = new Map<string, string>()
  const patterns: Tables['patterns'] = []
  for (const [english, spanish] of Object.entries(es)) {
    const from = to === 'es' ? english : spanish
    const target = to === 'es' ? spanish : english
    exact.set(from, target)
    if (!from.includes('{')) continue
    const names: string[] = []
    let source = ''
    let last = 0
    for (const match of from.matchAll(PLACEHOLDER)) {
      source += escapeRegExp(from.slice(last, match.index)) + '(.+?)'
      names.push(match[1])
      last = (match.index ?? 0) + match[0].length
    }
    source += escapeRegExp(from.slice(last))
    patterns.push({
      re: new RegExp(`^${source}$`, 's'),
      make: (values) => {
        const vars: Record<string, string> = {}
        names.forEach((name, i) => (vars[name] = values[i]))
        return target.replace(PLACEHOLDER, (_, name: string) => vars[name] ?? '')
      },
      weight: source.replace(/\(\.\+\?\)/g, '').length
    })
  }
  patterns.sort((a, b) => b.weight - a.weight)
  const tables = { exact, patterns }
  cache.set(to, tables)
  return tables
}

function translate(text: string, tables: Tables): string {
  const lead = /^\s*/.exec(text)?.[0] ?? ''
  const trail = /\s*$/.exec(text)?.[0] ?? ''
  const core = text.slice(lead.length, text.length - trail.length)
  if (!core) return text
  const direct = tables.exact.get(core)
  if (direct) return lead + direct + trail
  for (const pattern of tables.patterns) {
    const match = core.match(pattern.re)
    if (match) return lead + pattern.make(match.slice(1)) + trail
  }
  return text
}

/** Rewrites the visible text and labels into the given language. */
export function translateDom(to: Language): void {
  const tables = tablesFor(to)
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = (node as Text).parentElement
      if (!parent || SKIP_TAGS.has(parent.tagName) || parent.isContentEditable) continue
      const next = translate(node.nodeValue ?? '', tables)
      if (next !== node.nodeValue) node.nodeValue = next
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element
      if (SKIP_TAGS.has(el.tagName) || (el as HTMLElement).isContentEditable) continue
      for (const name of ATTRIBUTES) {
        const value = el.getAttribute(name)
        if (!value) continue
        const next = translate(value, tables)
        if (next !== value) el.setAttribute(name, next)
      }
    }
  }
}
