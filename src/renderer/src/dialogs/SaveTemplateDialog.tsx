// i18n-es: textos de la interfaz traducidos al español
import { useState } from 'react'
import type { DesignDocument } from '@shared/model'
import { Modal } from '@renderer/components/ui'
import { saveAsTemplate } from '@renderer/io/projectIo'
import { bumpLibrary } from '@renderer/store/libraryStore'

export function SaveTemplateDialog({ doc, onClose }: { doc: DesignDocument; onClose: () => void }) {
  const [title, setTitle] = useState(doc.title || 'Mi plantilla')
  const [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    await saveAsTemplate(title.trim() || 'Mi plantilla')
    bumpLibrary()
    setBusy(false)
    onClose()
  }
  return (
    <Modal
      title="Guardar como plantilla"
      onClose={onClose}
      footer={
        <>
          <button className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" disabled={busy} onClick={() => void save()}>
            Guardar plantilla
          </button>
        </>
      }
    >
      <label className="field">
        <span className="field-label">Nombre de la plantilla</span>
        <input className="input" value={title} autoFocus maxLength={120} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void save()} />
      </label>
      <p className="muted small">
        Guarda {doc.pages.length} página{doc.pages.length === 1 ? '' : 's'} con sus imágenes en Mis plantillas en este PC. Puedes empezar nuevos diseños a partir de ella o añadir sus páginas a otros diseños.
      </p>
    </Modal>
  )
}
