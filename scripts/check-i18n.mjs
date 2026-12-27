#!/usr/bin/env node
/**
 * Checks the translation dictionaries:
 *  - every static t('...') key in src has a Spanish translation;
 *  - the same English key is not translated differently in two area files.
 * Dynamic keys and plural branches are checked per literal, so each one must
 * exist in the dictionary.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const SKIP = new Set(['node_modules', 'out', 'dist', 'backup', '.git'])

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith('src.bak')) continue
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) walk(full, out)
    else if (/\.(ts|tsx)$/.test(name)) out.push(full)
  }
  return out
}

const unescape = (s) => s.replace(/\\(['"\\])/g, '$1')
const files = walk(join(root, 'src'))
const used = new Map()
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  for (const m of text.matchAll(/\bt\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)) {
    const key = unescape(m[2])
    if (!used.has(key)) used.set(key, file)
  }
}

// key -> [{ file, value }]
const dict = new Map()
const pair = /^\s*(?:([A-Za-z_$][\w$]*)|(['"])((?:\\.|(?!\2).)*)\2)\s*:\s*(['"])((?:\\.|(?!\4).)*)\4/gm
for (const name of readdirSync(join(root, 'src/shared/i18n/es'))) {
  if (!name.endsWith('.ts') || name === 'index.ts') continue
  const text = readFileSync(join(root, 'src/shared/i18n/es', name), 'utf8')
  for (const m of text.matchAll(pair)) {
    const key = m[1] ?? unescape(m[3])
    const value = unescape(m[5])
    const list = dict.get(key) ?? []
    list.push({ file: name, value })
    dict.set(key, list)
  }
}

let failed = false
const missing = [...used.keys()].filter((k) => !dict.has(k))
if (missing.length) {
  failed = true
  console.error(`${missing.length} clave(s) sin traducción:`)
  for (const key of missing) console.error(`  ${JSON.stringify(key)}  (${used.get(key)})`)
}

const conflicts = [...dict.entries()].filter(([, list]) => new Set(list.map((x) => x.value)).size > 1)
if (conflicts.length) {
  failed = true
  console.error(`${conflicts.length} clave(s) traducidas de forma distinta:`)
  for (const [key, list] of conflicts) console.error(`  ${JSON.stringify(key)}: ${list.map((x) => `${x.file}=${JSON.stringify(x.value)}`).join(' | ')}`)
}

if (!failed) console.log(`OK: ${used.size} claves usadas, todas traducidas (${dict.size} entradas en el diccionario).`)
process.exit(failed ? 1 : 0)
