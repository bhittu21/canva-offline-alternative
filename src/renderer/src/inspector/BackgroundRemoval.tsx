// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useState } from 'react'
import { Eraser, KeyRound } from 'lucide-react'
import type { RemoveBgState } from '@shared/ipc'
import type { ImageElement } from '@shared/model'
import { Modal } from '@renderer/components/ui'
import { cleanError, showToast } from '@renderer/components/toast'
import { assets } from '@renderer/store/assets'
import { editor } from '@renderer/store/editorStore'
import { openDialog, useDialog } from '@renderer/store/uiStore'
import { Section } from './common'

type Status = { kind: 'idle' } | { kind: 'working' } | { kind: 'error'; message: string }

/** "Remove background" for the selected photo, using the optional remove.bg service with the user's own key. */
export function BackgroundRemoval({ element }: { element: ImageElement }) {
  const [state, setState] = useState<RemoveBgState | null>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [askConsent, setAskConsent] = useState(false)
  const dialog = useDialog()

  // Refresh after the Settings dialog closes, in case a key was added or removed.
  useEffect(() => {
    if (dialog === null) window.api.removeBg.state().then(setState).catch(() => setState(null))
  }, [dialog])

  useEffect(() => setStatus({ kind: 'idle' }), [element.id])

  const run = async () => {
    const source = element.assetId ? assets.get(element.assetId) : undefined
    if (!source) return setStatus({ kind: 'error', message: 'Faltan los datos de la imagen.' })
    setStatus({ kind: 'working' })
    try {
      const result = await window.api.removeBg.run(source.bytes, source.mime)
      const assetId = assets.add(result.bytes, 'image/png')
      // One undo step brings the original image back.
      editor.change('Remove background', (doc) => {
        doc.assets.push({ id: assetId, name: `${element.name} (sin fondo)`, mime: 'image/png' })
        for (const page of doc.pages) {
          const el = page.elements.find((e) => e.id === element.id)
          if (el && el.type === 'image') el.assetId = assetId
        }
      })
      setStatus({ kind: 'idle' })
      showToast(
        result.creditsCharged !== null ? `Fondo eliminado (remove.bg cobró ${result.creditsCharged} crédito${result.creditsCharged === 1 ? '' : 's'})` : 'Fondo eliminado'
      )
    } catch (error) {
      setStatus({ kind: 'error', message: cleanError(error) })
    }
  }

  const start = () => {
    if (!state?.configured) return openDialog('settings', 'background')
    if (!state.consent) return setAskConsent(true)
    void run()
  }

  const agree = async () => {
    setState(await window.api.removeBg.setConsent(true))
    setAskConsent(false)
    void run()
  }

  return (
    <Section title="Quitar fondo" badge={<span className="badge online">En línea · remove.bg</span>}>
      <button className="btn block" onClick={start} disabled={status.kind === 'working' || element.locked}>
        {status.kind === 'working' ? (
          <>
            <span className="spinner" aria-hidden="true" /> Quitando el fondo…
          </>
        ) : state?.configured ? (
          <>
            <Eraser size={15} /> Quitar fondo
          </>
        ) : (
          <>
            <KeyRound size={15} /> Configurar la eliminación de fondo…
          </>
        )}
      </button>
      {status.kind === 'error' && <p className="small error-text">{status.message}</p>}
      <p className="muted small" style={{ marginTop: 8 }}>
        {state?.configured ? 'Envía solo esta imagen a remove.bg. Deshacer (Ctrl+Z) restaura la original.' : 'Opcional. Requiere conexión a internet y tu propia clave de API de remove.bg (incluye algunas llamadas gratuitas de baja resolución cada mes).'}
      </p>

      {askConsent && (
        <Modal
          title="¿Enviar esta imagen a remove.bg?"
          onClose={() => setAskConsent(false)}
          footer={
            <>
              <button className="btn ghost" onClick={() => setAskConsent(false)}>
                Cancelar
              </button>
              <button className="btn primary" onClick={() => void agree()}>
                Aceptar y quitar el fondo
              </button>
            </>
          }
        >
          <p>
            Para quitar el fondo, esta imagen se sube por internet a <strong>remove.bg</strong> usando tu clave de API. El resultado se descarga de vuelta en
            tu diseño.
          </p>
          <p className="muted small">
            Cada solicitud usa una de tus llamadas gratuitas o tus créditos de remove.bg. Solo se te preguntará una vez; puedes retirar el consentimiento en Ajustes. No se envía nada más de tu diseño.
          </p>
        </Modal>
      )}
    </Section>
  )
}
