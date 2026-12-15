// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useState, type ReactNode } from 'react'
import { Bot, CheckCircle2, Eraser, ExternalLink, Image, Info, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'
import { nanoid } from 'nanoid'
import type { AiLogEntry, AiProviderState, PhotoProviderId, RemoveBgAccount, RemoveBgState, ServiceState } from '@shared/ipc'
import { aiPresets, presetFor } from '@shared/aiPresets'
import { Modal, Segmented, Switch } from '@renderer/components/ui'
import { cleanError, showToast } from '@renderer/components/toast'
import { confirmAction, uiStore, updatePrefs, usePrefs, useUi, type SettingsTab } from '@renderer/store/uiStore'

const tabs: { id: SettingsTab; label: string; icon: ReactNode }[] = [
  { id: 'general', label: 'General', icon: <SlidersHorizontal size={16} /> },
  { id: 'photos', label: 'Fotos de stock', icon: <Image size={16} /> },
  { id: 'ai', label: 'Proveedores de IA', icon: <Bot size={16} /> },
  { id: 'background', label: 'Eliminación de fondo', icon: <Eraser size={16} /> },
  { id: 'about', label: 'Acerca de y privacidad', icon: <Info size={16} /> }
]

const link = (url: string, label: ReactNode) => (
  <a href="#" onClick={(e) => (e.preventDefault(), window.api.openExternal(url))}>
    {label} <ExternalLink size={11} style={{ verticalAlign: '-1px' }} />
  </a>
)

/**
 * Settings. Normal editing needs none of this: every online feature is
 * optional, listed with its provider, and uses keys stored encrypted on this
 * PC by the main process. The window never sees a saved key again.
 */
export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const tab = useUi((s) => s.settingsTab)
  return (
    <Modal title="Ajustes" onClose={onClose} size="xwide">
      <div className="settings">
        <nav className="settings-nav" aria-label="Secciones de ajustes">
          {tabs.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id} onClick={() => uiStore.setState({ settingsTab: t.id })}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
        <div className="settings-content">
          {tab === 'general' && <GeneralTab />}
          {tab === 'photos' && <PhotosTab />}
          {tab === 'ai' && <AiTab />}
          {tab === 'background' && <RemoveBgTab />}
          {tab === 'about' && <AboutTab />}
        </div>
      </div>
    </Modal>
  )
}

function Heading({ title, badge }: { title: string; badge?: ReactNode }) {
  return (
    <div className="settings-heading">
      <h3>{title}</h3>
      {badge}
    </div>
  )
}

// ---------------------------------------------------------------- Key entry

type Check = { kind: 'idle' } | { kind: 'checking' } | { kind: 'ok'; message: string } | { kind: 'error'; message: string }

/** Paste, test, save and remove an API key. The saved key itself is never shown again. */
function KeyField(props: {
  name: string
  configured: boolean
  placeholder: string
  test: (key?: string) => Promise<string>
  save: (key: string | null) => Promise<void>
  help?: ReactNode
}) {
  const [key, setKey] = useState('')
  const [check, setCheck] = useState<Check>({ kind: 'idle' })
  const [replacing, setReplacing] = useState(false)

  const runTest = async (candidate?: string) => {
    setCheck({ kind: 'checking' })
    try {
      setCheck({ kind: 'ok', message: await props.test(candidate) })
      return true
    } catch (error) {
      setCheck({ kind: 'error', message: cleanError(error) })
      return false
    }
  }

  const save = async () => {
    try {
      await props.save(key.trim())
      setKey('')
      setReplacing(false)
      showToast(`Clave de ${props.name} guardada`)
      void runTest()
    } catch (error) {
      setCheck({ kind: 'error', message: cleanError(error) })
    }
  }

  const remove = async () => {
    if ((await confirmAction({ title: '¿Eliminar clave?', message: `¿Eliminar la clave guardada de ${props.name} de este PC?`, confirmLabel: 'Eliminar', danger: true })) !== 'confirm') return
    await props.save(null)
    setCheck({ kind: 'idle' })
    showToast(`Clave de ${props.name} eliminada`)
  }

  return (
    <div className="field">
      <span className="field-label">Clave de API</span>
      {props.configured && !replacing ? (
        <div className="key-row">
          <span className="key-saved">
            <CheckCircle2 size={15} /> Guardada, cifrada en este PC
          </span>
          <button className="btn sm" onClick={() => void runTest()} disabled={check.kind === 'checking'}>
            Probar
          </button>
          <button className="btn sm" onClick={() => setReplacing(true)}>
            Reemplazar
          </button>
          <button className="btn sm danger" onClick={() => void remove()}>
            Eliminar
          </button>
        </div>
      ) : (
        <div className="key-row">
          <input
            className="input grow"
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder={props.placeholder}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            aria-label={`Clave de API de ${props.name}`}
          />
          <button className="btn sm" disabled={!key.trim() || check.kind === 'checking'} onClick={() => void runTest(key.trim())}>
            Probar
          </button>
          <button className="btn sm primary" disabled={!key.trim()} onClick={() => void save()}>
            Guardar
          </button>
          {replacing && (
            <button className="btn sm ghost" onClick={() => setReplacing(false)}>
              Cancelar
            </button>
          )}
        </div>
      )}
      {props.help && <span className="muted small">{props.help}</span>}
      {check.kind === 'checking' && (
        <span className="small row" style={{ gap: 6 }}>
          <span className="spinner" /> Comprobando…
        </span>
      )}
      {check.kind === 'error' && <span className="small error-text">{check.message}</span>}
      {check.kind === 'ok' && <span className="small ok-text">{check.message}</span>}
    </div>
  )
}

// ---------------------------------------------------------------- General

function GeneralTab() {
  const prefs = usePrefs()
  if (!prefs) return <span className="spinner" />
  return (
    <>
      <section className="settings-section">
        <Heading title="Apariencia" />
        <Segmented
          block
          value={prefs.theme}
          label="Tema"
          onChange={(theme) => void updatePrefs({ theme })}
          options={[
            { value: 'light', label: 'Claro' },
            { value: 'dark', label: 'Oscuro' },
            { value: 'system', label: 'Igual que Windows' }
          ]}
        />
      </section>
      <section className="settings-section">
        <Heading title="Guardado" />
        <div className="stack" style={{ gap: 12 }}>
          <Switch
            label="Guardado automático"
            hint="Los diseños que ya tienen un archivo se guardan unos segundos después de cada cambio. Los diseños nuevos reciben una copia de recuperación hasta que los guardes."
            checked={prefs.autosave}
            onChange={(autosave) => void updatePrefs({ autosave })}
          />
          <p className="muted small" style={{ margin: 0 }}>
            Incluso con el guardado automático desactivado se conserva una copia de recuperación del trabajo sin guardar, así que un cierre inesperado o un corte de luz nunca pierde más que unos segundos. Los diseños recuperados se ofrecen en la pantalla de inicio.
          </p>
        </div>
      </section>
      <section className="settings-section">
        <Heading title="Lienzo" />
        <div className="stack" style={{ gap: 12 }}>
          <Switch label="Mostrar reglas" checked={prefs.showRulers} onChange={(showRulers) => void updatePrefs({ showRulers })} />
          <Switch label="Ajustar a página, elementos y guías" checked={prefs.snapping} onChange={(snapping) => void updatePrefs({ snapping })} />
        </div>
      </section>
    </>
  )
}

// ---------------------------------------------------------------- Photos

const photoInfo: Record<PhotoProviderId, { name: string; keyUrl: string; terms: string; help: string }> = {
  unsplash: {
    name: 'Unsplash',
    keyUrl: 'https://unsplash.com/oauth/applications',
    terms: 'https://unsplash.com/api-terms',
    help: 'Crea una cuenta de desarrollador gratuita, luego abre “New Application” y copia su Access Key. Las aplicaciones nuevas empiezan en modo demo (50 búsquedas por hora), suficiente para uso personal.'
  },
  pexels: {
    name: 'Pexels',
    keyUrl: 'https://www.pexels.com/api/',
    terms: 'https://www.pexels.com/api/documentation/#guidelines',
    help: 'Inicia sesión en Pexels, abre “Image & Video API” y solicita tu clave de API gratuita.'
  }
}

function PhotosTab() {
  const prefs = usePrefs()
  const [state, setState] = useState<Record<PhotoProviderId, ServiceState> | null>(null)
  useEffect(() => {
    window.api.photos.state().then(setState).catch(() => setState(null))
  }, [])
  return (
    <>
      <p className="settings-intro">
        Opcional. La búsqueda de fotos de stock solo envía tus palabras de búsqueda al proveedor. Las miniaturas se cargan desde los servidores del proveedor y la foto que eliges se descarga en tu diseño con el
        crédito del fotógrafo. Subir tus propias imágenes siempre funciona sin clave.
      </p>
      {(['unsplash', 'pexels'] as const).map((id) => (
        <section key={id} className="settings-section">
          <Heading title={photoInfo[id].name} badge={<span className="badge online">En línea · opcional</span>} />
          <KeyField
            name={photoInfo[id].name}
            configured={state?.[id]?.configured ?? false}
            placeholder={`Pega tu clave ${id === 'unsplash' ? 'de acceso' : 'de API'} de ${photoInfo[id].name}`}
            test={async (key) => {
              const r = await window.api.photos.test(id, key)
              return `Conectado.${r.remaining !== null ? ` ${r.remaining} solicitudes restantes esta hora.` : ''}`
            }}
            save={async (key) => setState(await window.api.photos.setKey(id, key))}
            help={
              <>
                {photoInfo[id].help} {link(photoInfo[id].keyUrl, 'Obtener una clave')} · {link(photoInfo[id].terms, 'Términos de la API')}
              </>
            }
          />
          {prefs && (
            <label className="radio small" style={{ marginTop: 8 }}>
              <input type="radio" checked={prefs.photoProvider === id} onChange={() => void updatePrefs({ photoProvider: id })} /> Usar {photoInfo[id].name} en el panel Fotos
            </label>
          )}
        </section>
      ))}
    </>
  )
}

// ---------------------------------------------------------------- AI

function AiTab() {
  const prefs = usePrefs()
  const [providers, setProviders] = useState<AiProviderState[] | null>(null)
  const [log, setLog] = useState<AiLogEntry[]>([])
  const [adding, setAdding] = useState('')

  const reload = async () => {
    setProviders(await window.api.ai.providers())
    setLog(await window.api.ai.log())
  }
  useEffect(() => {
    void reload().catch(() => setProviders([]))
  }, [])

  const add = async (presetId: string) => {
    const preset = aiPresets.find((p) => p.id === presetId)
    if (!preset) return
    const taken = providers?.some((p) => p.id === preset.id)
    const id = taken ? `${preset.id}-${nanoid(4).toLowerCase()}` : preset.id
    try {
      setProviders(
        await window.api.ai.saveProvider({
          id,
          label: preset.label,
          protocol: preset.protocol,
          baseUrl: preset.baseUrl || 'https://',
          model: '',
          imageModel: preset.imageModel,
          enabled: true,
          local: preset.local
        })
      )
    } catch {
      // A custom service needs its address first; add it with a placeholder the user then edits.
      setProviders(await window.api.ai.saveProvider({ id, label: preset.label, protocol: preset.protocol, baseUrl: 'https://example.com/v1', model: '', imageModel: '', enabled: false, local: false }))
    }
    setAdding('')
  }

  // Same rule as the AI Studio: the chosen provider if it is ready, otherwise the first ready one.
  const ready = (providers ?? []).filter((p) => p.enabled && p.model && (p.local || p.hasKey))
  const activeId = (ready.find((p) => p.id === prefs?.activeAiProvider) ?? ready[0])?.id

  return (
    <>
      <p className="settings-intro">
        Estudio IA funciona con un modelo en este PC (gratis, privado) o con tu propia clave para un servicio en línea. El proceso en segundo plano de la app hace las solicitudes, las claves se cifran con Windows y
        los servicios en línea solo se contactan tras tu consentimiento. Los prompts y las claves nunca se escriben en registros ni en archivos de diseño.
      </p>
      <section className="settings-section">
        <Heading title="Tus proveedores" />
        {providers === null && <span className="spinner" />}
        {providers?.length === 0 && <p className="small muted">Aún no hay proveedor de IA. Añade uno abajo.</p>}
        {providers?.map((p) => (
          <ProviderCard key={p.id} provider={p} active={activeId === p.id} onChange={setProviders} />
        ))}
        <div className="row" style={{ gap: 8, marginTop: 12 }}>
          <select className="select grow" value={adding} onChange={(e) => setAdding(e.target.value)} aria-label="Proveedor que añadir">
            <option value="">Añadir un proveedor…</option>
            {aiPresets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
                {p.local ? ' · gratis, se ejecuta en este PC' : ''}
              </option>
            ))}
          </select>
          <button className="btn primary" disabled={!adding} onClick={() => void add(adding)}>
            <Plus size={15} /> Añadir
          </button>
        </div>
        {adding && <p className="small muted">{aiPresets.find((p) => p.id === adding)?.note}</p>}
      </section>
      <section className="settings-section">
        <Heading title="Actividad reciente de IA" badge={<button className="btn sm ghost" onClick={() => void reload()}>Actualizar</button>} />
        {log.length === 0 ? (
          <p className="small muted">Aún no hay solicitudes. Aquí solo se registran la hora, el proveedor, el modelo, la función, la duración y los recuentos de tokens, y solo hasta que se cierre la app.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="log-table">
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Función</th>
                  <th>Proveedor</th>
                  <th>Modelo</th>
                  <th>Tokens entrada / salida</th>
                  <th>Tiempo</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {log.slice(0, 30).map((e, i) => (
                  <tr key={i}>
                    <td>{new Date(e.time).toLocaleTimeString()}</td>
                    <td>{e.feature}</td>
                    <td>{e.provider}</td>
                    <td>{e.model}</td>
                    <td>
                      {e.inputTokens ?? '–'} / {e.outputTokens ?? '–'}
                    </td>
                    <td>{(e.ms / 1000).toFixed(1)} s</td>
                    <td className={e.ok ? 'ok-text' : 'error-text'} title={e.error}>
                      {e.ok ? 'OK' : 'Falló'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="small muted">Los recuentos de tokens son los que informó el proveedor. Los costes dependen de tu plan; consulta la página de precios del proveedor.</p>
      </section>
    </>
  )
}

function ProviderCard({ provider: p, active, onChange }: { provider: AiProviderState; active: boolean; onChange: (list: AiProviderState[]) => void }) {
  const preset = presetFor(p.id)
  const [models, setModels] = useState<string[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [baseUrl, setBaseUrl] = useState(p.baseUrl)

  const save = async (patch: Partial<AiProviderState>) => {
    try {
      setError(null)
      const { hasKey: _k, consent: _c, ...config } = { ...p, ...patch }
      onChange(await window.api.ai.saveProvider(config))
    } catch (e) {
      setError(cleanError(e))
    }
  }

  const loadModels = async () => {
    setLoading(true)
    setError(null)
    try {
      const list = await window.api.ai.listModels(p.id)
      setModels(list)
      if (list.length === 0) setError('El servicio no devolvió modelos. Para Ollama, ejecuta primero “ollama pull llama3.2”.')
      else if (!p.model) void save({ model: list[0] })
    } catch (e) {
      setError(cleanError(e))
    } finally {
      setLoading(false)
    }
  }

  const remove = async () => {
    if ((await confirmAction({ title: `¿Eliminar ${p.label}?`, message: 'Sus ajustes y su clave guardada se eliminarán de este PC.', confirmLabel: 'Eliminar', danger: true })) !== 'confirm') return
    onChange(await window.api.ai.removeProvider(p.id))
  }

  const needsKey = !p.local
  const ready = p.enabled && !!p.model && (p.local || p.hasKey)

  return (
    <div className={`provider-card${active ? ' active' : ''}`}>
      <div className="settings-heading">
        <h3>
          {p.label} {active && <span className="badge accent">En uso</span>}
        </h3>
        <span className="row" style={{ gap: 6 }}>
          <span className={`badge ${p.local ? 'local' : 'online'}`}>{p.local ? 'En este PC' : 'En línea'}</span>
          <span className={`badge ${ready ? 'ok' : 'warn'}`}>{ready ? 'Listo' : !p.enabled ? 'Desactivado' : !p.model ? 'Elige un modelo' : 'Falta la clave'}</span>
        </span>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        {(preset?.id === 'custom' || p.local) && (
          <label className="field">
            <span className="field-label">Dirección del servicio</span>
            <div className="key-row">
              <input className="input grow" value={baseUrl} spellCheck={false} onChange={(e) => setBaseUrl(e.target.value)} />
              <button className="btn sm" disabled={baseUrl === p.baseUrl} onClick={() => void save({ baseUrl: baseUrl.trim(), enabled: true })}>
                Guardar
              </button>
            </div>
          </label>
        )}
        {needsKey && (
          <KeyField
            name={p.label}
            configured={p.hasKey}
            placeholder={`Pega tu clave de API de ${p.label}`}
            test={async (key) => {
              // Without a model yet, listing the models still proves the key works.
              if (!p.model) {
                const list = await window.api.ai.listModels(p.id, key)
                return `La clave funciona. ${list.length} modelo${list.length === 1 ? '' : 's'} disponible${list.length === 1 ? '' : 's'}: elige uno abajo.`
              }
              const r = await window.api.ai.test(p.id, key)
              return `Conectado a ${r.model}.`
            }}
            save={async (key) => onChange(await window.api.ai.setKey(p.id, key))}
            help={
              preset?.keyUrl && (
                <>
                  {link(preset.keyUrl, 'Obtener una clave')}
                  {preset.pricingUrl && <> · {link(preset.pricingUrl, 'Precios y límites gratuitos')}</>}
                </>
              )
            }
          />
        )}
        <div className="field">
          <span className="field-label">Modelo</span>
          <div className="key-row">
            {models && models.length > 0 ? (
              <select className="select grow" value={p.model} onChange={(e) => void save({ model: e.target.value })}>
                {!models.includes(p.model) && p.model && <option value={p.model}>{p.model}</option>}
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            ) : (
              <input className="input grow" value={p.model} placeholder="Carga la lista o escribe el nombre de un modelo" spellCheck={false} onChange={(e) => void save({ model: e.target.value.trim() })} />
            )}
            <button className="btn sm" disabled={loading || (needsKey && !p.hasKey)} onClick={() => void loadModels()}>
              {loading ? <span className="spinner" /> : null} Cargar modelos
            </button>
          </div>
          {p.local && <span className="muted small">{preset?.note}</span>}
        </div>
        {p.protocol === 'openai' && !p.local && (
          <label className="field">
            <span className="field-label">Modelo de imagen (opcional, para “Generar una imagen”)</span>
            <input className="input" value={p.imageModel} placeholder="Déjalo vacío si el servicio no puede crear imágenes" spellCheck={false} onChange={(e) => void save({ imageModel: e.target.value.trim() })} />
          </label>
        )}
        {error && <span className="small error-text">{error}</span>}
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Switch label="Activado" checked={p.enabled} onChange={(enabled) => void save({ enabled })} />
          {!active && ready && (
            <button
              className="btn sm"
              onClick={() =>
                void window.api.ai.setActive(p.id).then(() => {
                  const prefs = uiStore.getState().prefs
                  if (prefs) uiStore.setState({ prefs: { ...prefs, activeAiProvider: p.id } })
                })
              }
            >
              Usar este
            </button>
          )}
          {!p.local && p.consent && (
            <button className="btn sm ghost" onClick={async () => onChange(await window.api.ai.setConsent(p.id, false))}>
              Retirar consentimiento
            </button>
          )}
          <span className="grow" />
          <button className="btn sm danger" onClick={() => void remove()}>
            <Trash2 size={14} /> Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- remove.bg

function RemoveBgTab() {
  const [state, setState] = useState<RemoveBgState | null>(null)
  useEffect(() => {
    window.api.removeBg.state().then(setState).catch(() => setState({ configured: false, consent: false }))
  }, [])
  const describe = (a: RemoveBgAccount) => `Conectado.${a.freeCalls !== null ? ` Llamadas gratuitas restantes este mes: ${a.freeCalls}.` : ''}${a.credits !== null ? ` Créditos: ${a.credits}.` : ''}`
  return (
    <section className="settings-section">
      <Heading title="remove.bg" badge={<span className="badge online">En línea · opcional</span>} />
      <p className="muted small">
        Elimina el fondo de una foto seleccionada. La imagen se sube a remove.bg y el resultado se descarga de vuelta en tu diseño. Tu cuenta de remove.bg recibe una serie de llamadas gratuitas cada
        mes; después, remove.bg cobra créditos en tu cuenta. Esta app nunca compra créditos.
      </p>
      <p className="notice small">remove.bg ha anunciado que su servicio independiente se traslada a Canva el 1 de diciembre de 2026, así que esta API podría dejar de funcionar a partir de esa fecha. Hay un eliminador de fondo local y sin conexión en la hoja de ruta.</p>
      <KeyField
        name="remove.bg"
        configured={state?.configured ?? false}
        placeholder="Pega tu clave de API de remove.bg"
        test={async (key) => describe(await window.api.removeBg.check(key))}
        save={async (key) => setState(await window.api.removeBg.setKey(key))}
        help={<>Obtén una clave en {link('https://www.remove.bg/dashboard#api-key', 'remove.bg › Dashboard › API keys')}. Se guarda con cifrado de Windows y nunca se incluye en los archivos de diseño ni en las exportaciones.</>}
      />
      {state?.configured && state.consent && (
        <label className="checkbox small" style={{ marginTop: 10 }}>
          <input type="checkbox" checked onChange={async () => setState(await window.api.removeBg.setConsent(false))} />
          Permitido enviar imágenes a remove.bg (desmarca para que se vuelva a preguntar)
        </label>
      )}
    </section>
  )
}

// ---------------------------------------------------------------- About

function AboutTab() {
  return (
    <>
      <section className="settings-section">
        <Heading title="Design Studio" />
        <p className="small">
          Un editor de diseño que funciona por completo en este PC. No hay cuenta, ni nube, ni rastreo. Los diseños son archivos <code>.odesign</code> normales allí donde los guardes.
        </p>
      </section>
      <section className="settings-section">
        <Heading title="Qué se envía a internet y cuándo" />
        <ul className="small" style={{ paddingLeft: 18, margin: 0, lineHeight: 1.7 }}>
          <li>Nada, a menos que añadas una clave o un modelo de IA local en estos ajustes.</li>
          <li>Fotos de stock: tus palabras de búsqueda se envían a Unsplash o Pexels; las miniaturas se cargan desde sus servidores.</li>
          <li>Estudio IA: lo que describe cada herramienta (tu prompt y, para el asistente de maquetación, un resumen de texto de la página) se envía al proveedor que elijas, tras tu consentimiento. Los modelos locales no envían nada.</li>
          <li>Eliminación de fondo: la imagen seleccionada se envía a remove.bg, tras tu consentimiento.</li>
        </ul>
      </section>
      <section className="settings-section">
        <Heading title="Créditos y licencias" />
        <ul className="small" style={{ paddingLeft: 18, margin: 0, lineHeight: 1.7 }}>
          <li>Iconos: {link('https://lucide.dev', 'Lucide')} (licencia ISC).</li>
          <li>Fuentes: fuentes de código abierto bajo la SIL Open Font Licence, incluidas mediante Fontsource.</li>
          <li>Plantillas, elementos e ilustraciones: trabajo original creado para esta app, de uso libre.</li>
          <li>Fotos de stock: bajo la licencia de {link('https://unsplash.com/license', 'Unsplash')} o {link('https://www.pexels.com/license/', 'Pexels')}; los créditos se conservan en tu diseño.</li>
          <li>Inspirado en el flujo de trabajo de las herramientas de diseño en línea; sin relación con Canva ni respaldo de esta.</li>
        </ul>
      </section>
    </>
  )
}
