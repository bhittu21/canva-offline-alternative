// i18n-es: textos de la interfaz traducidos al español
import { getRemoveBgKey } from './secrets'
import { testOverride } from './net'

/**
 * Optional online feature: background removal by remove.bg
 * (https://www.remove.bg/api). Requests are made from the main process so the
 * API key never reaches the UI. Everything else in the app works offline.
 */

const API_BASE = testOverride('REMOVE_BG_API_BASE') || 'https://api.remove.bg/v1.0'
const MAX_UPLOAD_BYTES = 22 * 1024 * 1024
const TIMEOUT_MS = 60_000

export interface RemoveBgResult {
  bytes: Uint8Array
  creditsCharged: number | null
}

export interface RemoveBgAccount {
  credits: number | null
  freeCalls: number | null
}

export class RemoveBgError extends Error {}

export async function removeBackground(image: Uint8Array, mime: string, apiKey?: string): Promise<RemoveBgResult> {
  const key = apiKey ?? (await getRemoveBgKey())
  if (!key) throw new RemoveBgError('Añade primero tu clave de API de remove.bg en Ajustes.')
  if (image.byteLength > MAX_UPLOAD_BYTES) throw new RemoveBgError('Esta imagen supera los 22 MB, el límite de subida de remove.bg.')

  const form = new FormData()
  form.append('image_file', new Blob([Buffer.from(image)], { type: mime }), `image.${mime.split('/')[1] ?? 'png'}`)
  form.append('size', 'auto')
  form.append('format', 'png')

  const response = await request(`${API_BASE}/removebg`, { method: 'POST', headers: { 'X-Api-Key': key }, body: form })
  if (!response.ok) throw new RemoveBgError(await describeError(response))
  const charged = Number(response.headers.get('x-credits-charged'))
  return {
    bytes: new Uint8Array(await response.arrayBuffer()),
    creditsCharged: Number.isFinite(charged) ? charged : null
  }
}

/** Checks a key and reads the balance. This call does not use any credits. */
export async function checkAccount(apiKey?: string): Promise<RemoveBgAccount> {
  const key = apiKey ?? (await getRemoveBgKey())
  if (!key) throw new RemoveBgError('No hay ninguna clave de API de remove.bg guardada.')
  const response = await request(`${API_BASE}/account`, { headers: { 'X-Api-Key': key } })
  if (!response.ok) throw new RemoveBgError(await describeError(response))
  const json = (await response.json()) as {
    data?: { attributes?: { credits?: { total?: number }; api?: { free_calls?: number } } }
  }
  const attributes = json.data?.attributes
  return {
    credits: typeof attributes?.credits?.total === 'number' ? attributes.credits.total : null,
    freeCalls: typeof attributes?.api?.free_calls === 'number' ? attributes.api.free_calls : null
  }
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (error) {
    if ((error as Error).name === 'TimeoutError') throw new RemoveBgError('remove.bg tardó demasiado en responder. Inténtalo de nuevo.')
    throw new RemoveBgError('No se pudo conectar con remove.bg. Comprueba tu conexión a internet. (El resto del editor funciona sin conexión.)')
  }
}

async function describeError(response: Response): Promise<string> {
  let detail = ''
  try {
    const body = (await response.json()) as { errors?: { title?: string; detail?: string }[] }
    detail = body.errors?.[0]?.detail || body.errors?.[0]?.title || ''
  } catch {
    // Not JSON; fall back to the status code.
  }
  switch (response.status) {
    case 400:
      return `remove.bg no pudo procesar esta imagen${detail ? `: ${detail}` : '.'}`
    case 402:
      return 'Tu cuenta de remove.bg no tiene llamadas gratuitas ni créditos.'
    case 403:
      return 'remove.bg rechazó la clave de API. Compruébala en Ajustes.'
    case 429:
      return 'Demasiadas solicitudes a remove.bg. Espera un minuto e inténtalo de nuevo (no se cobraron créditos).'
    default:
      return `remove.bg devolvió un error (${response.status})${detail ? `: ${detail}` : '.'}`
  }
}
