import { dialogs } from './dialogs'
import { editor } from './editor'
import { inspector } from './inspector'
import { main } from './main'
import { panels } from './panels'
import { shell } from './shell'

/** Spanish translations, keyed by the English source text. */
export const es: Record<string, string> = { ...shell, ...panels, ...inspector, ...editor, ...dialogs, ...main }
