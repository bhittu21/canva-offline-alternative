import type { AiProtocol } from './ipc'

/**
 * AI services the app knows how to talk to. Model names change often, so the
 * app never hard-codes one: after adding a key, "Load models" asks the
 * service which models this key can use. Prices and free allowances also
 * change, so each entry links to the provider's own page instead of quoting
 * numbers that may be out of date.
 */
export interface AiPreset {
  id: string
  label: string
  protocol: AiProtocol
  baseUrl: string
  local: boolean
  needsKey: boolean
  /** Default model for text-to-image, when the service has an OpenAI-style images endpoint. */
  imageModel: string
  keyUrl: string
  pricingUrl: string
  note: string
}

export const aiPresets: AiPreset[] = [
  {
    id: 'ollama',
    label: 'Ollama (en este PC)',
    protocol: 'openai',
    baseUrl: 'http://localhost:11434/v1',
    local: true,
    needsKey: false,
    imageModel: '',
    keyUrl: 'https://ollama.com/download',
    pricingUrl: 'https://ollama.com/library',
    note: 'Gratis y privado: los modelos se ejecutan en tu propio ordenador y no se sube nada. Instala Ollama y ejecuta, por ejemplo, "ollama pull llama3.2" (unos 2 GB). Los modelos pequeños necesitan unos 8 GB de RAM; la calidad es menor que la de los grandes modelos en línea.'
  },
  {
    id: 'lmstudio',
    label: 'LM Studio (en este PC)',
    protocol: 'openai',
    baseUrl: 'http://localhost:1234/v1',
    local: true,
    needsKey: false,
    imageModel: '',
    keyUrl: 'https://lmstudio.ai',
    pricingUrl: 'https://lmstudio.ai',
    note: 'Gratis y privado: descarga un modelo en LM Studio y arranca su servidor local. No se sube nada.'
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    local: false,
    needsKey: true,
    imageModel: '',
    keyUrl: 'https://aistudio.google.com/apikey',
    pricingUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    note: 'Tiene un plan gratuito con límites diarios pequeños para algunos modelos Flash. En el plan gratuito Google puede usar tus indicaciones para mejorar sus productos, y no está disponible para apps que atiendan a usuarios de la UE, Reino Unido o Suiza. Consulta los límites actuales en Google AI Studio.'
  },
  {
    id: 'groq',
    label: 'Groq',
    protocol: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1',
    local: false,
    needsKey: true,
    imageModel: '',
    keyUrl: 'https://console.groq.com/keys',
    pricingUrl: 'https://groq.com/pricing',
    note: 'Modelos abiertos alojados y rápidos. Ofrece un plan gratuito con límite de peticiones; los límites varían según el modelo y se muestran en la consola de Groq.'
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    protocol: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1',
    local: false,
    needsKey: true,
    imageModel: '',
    keyUrl: 'https://openrouter.ai/keys',
    pricingUrl: 'https://openrouter.ai/models',
    note: 'Una clave para muchos modelos de distintas empresas. Algunos modelos marcados como ":free" no cuestan nada pero tienen límites diarios bajos.'
  },
  {
    id: 'openai',
    label: 'OpenAI',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    local: false,
    needsKey: true,
    imageModel: 'gpt-image-1',
    keyUrl: 'https://platform.openai.com/api-keys',
    pricingUrl: 'https://openai.com/api/pricing',
    note: 'De pago, facturado por uso a tu cuenta de OpenAI. También admite texto a imagen.'
  },
  {
    id: 'anthropic',
    label: 'Anthropic Claude',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    local: false,
    needsKey: true,
    imageModel: '',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    pricingUrl: 'https://www.anthropic.com/pricing#api',
    note: 'De pago, facturado por uso a tu cuenta de Anthropic.'
  },
  {
    id: 'custom',
    label: 'Otro servicio compatible con OpenAI',
    protocol: 'openai',
    baseUrl: '',
    local: false,
    needsKey: true,
    imageModel: '',
    keyUrl: '',
    pricingUrl: '',
    note: 'Cualquier servicio con un endpoint /chat/completions compatible con OpenAI. Introduce su dirección, por ejemplo https://example.com/v1.'
  }
]

export function presetFor(id: string): AiPreset | undefined {
  return aiPresets.find((p) => id === p.id || id.startsWith(`${p.id}-`))
}
