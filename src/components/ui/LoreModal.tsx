import { useState } from 'react'
import { archiveLoreEntry, createLoreEntry, updateLoreEntry } from '../../services/loreService'
import { uploadImage } from '../../services/storageService'
import type {
  LoreEntrada,
  LoreParaPersonaje,
  Pizarra,
  TipoElementoLore,
  VisibilidadIC,
} from '../../types'
import { Modal } from './Modal'

interface LoreModalProps {
  board: Pizarra
  initial?: LoreEntrada | LoreParaPersonaje
  mode: 'post_it' | 'screenshot' | 'etiqueta'
  onClose: () => void
  onSaved: () => Promise<void>
}

const fieldClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100'
const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-700'
const visibilityOptions: VisibilidadIC[] = ['TODOS_IC', 'NADIE_IC', 'SELECTIVO_IC']
const colors = [
  { value: 'amarillo', label: 'Amarillo', css: 'bg-amber-100' },
  { value: 'rosa', label: 'Rosa', css: 'bg-rose-100' },
  { value: 'azul', label: 'Azul', css: 'bg-sky-100' },
  { value: 'verde', label: 'Verde', css: 'bg-emerald-100' },
]

export function LoreModal({ board, initial, mode, onClose, onSaved }: LoreModalProps) {
  const [title, setTitle] = useState(initial?.titulo ?? '')
  const [content, setContent] = useState(initial?.contenido ?? '')
  const [visibility, setVisibility] = useState<VisibilidadIC>(initial?.visibilidad ?? 'TODOS_IC')
  const [color, setColor] = useState(initial?.color ?? 'amarillo')
  const [date, setDate] = useState(initial?.fecha_ic ?? '')
  const [image, setImage] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const imageUrl = image
        ? (await uploadImage(board.id, 'screenshots', image)).publicUrl
        : initial?.imagen_url ?? null
      const values = {
        titulo: title.trim(),
        contenido: content.trim(),
        visibilidad: visibility,
        tipo_elemento: mode as TipoElementoLore,
        color,
        fecha_ic: date || null,
        imagen_url: imageUrl,
      }

      if (initial) {
        await updateLoreEntry(board.id, initial.id, values)
      } else {
        await createLoreEntry({
          pizarra_id: board.id,
          ...values,
          pos_x: 200 + Math.round(Math.random() * 300),
          pos_y: 120 + Math.round(Math.random() * 250),
        })
      }
      await onSaved()
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la entrada.')
    } finally {
      setBusy(false)
    }
  }

  async function archive() {
    if (!initial || !window.confirm(`¿Archivar "${initial.titulo}"?`)) return
    setBusy(true)
    setError('')
    try {
      await archiveLoreEntry(board.id, initial.id)
      await onSaved()
      onClose()
    } catch (archiveError) {
      setError(archiveError instanceof Error ? archiveError.message : 'No se pudo archivar la entrada.')
    } finally {
      setBusy(false)
    }
  }

  const heading = initial
    ? 'Editar elemento'
    : mode === 'post_it'
      ? 'Nuevo post-it'
      : mode === 'etiqueta'
        ? 'Nueva etiqueta'
        : 'Subir imagen o screenshot'

  return (
    <Modal onClose={onClose} title={heading}>
      <form className="space-y-4" onSubmit={submit}>
        <div>
          <label className={labelClass} htmlFor="lore-title">Título</label>
          <input className={fieldClass} id="lore-title" maxLength={120} onChange={(event) => setTitle(event.target.value)} required value={title} />
        </div>
        <div>
          <label className={labelClass} htmlFor="lore-content">Contenido</label>
          <textarea className={`${fieldClass} min-h-32 resize-y`} id="lore-content" onChange={(event) => setContent(event.target.value)} required value={content} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="lore-date">Fecha IC (opcional)</label>
            <input className={fieldClass} id="lore-date" onChange={(event) => setDate(event.target.value)} type="date" value={date ?? ''} />
          </div>
          <div>
            <label className={labelClass} htmlFor="lore-visibility">Visibilidad IC</label>
            <select className={fieldClass} id="lore-visibility" onChange={(event) => setVisibility(event.target.value as VisibilidadIC)} value={visibility}>
              {visibilityOptions.map((option) => <option key={option} value={option}>{option.replace('_', ' ')}</option>)}
            </select>
          </div>
        </div>
        {mode !== 'screenshot' && (
          <fieldset>
            <legend className={`${labelClass} mb-2`}>Color del elemento</legend>
            <div className="flex gap-2">
              {colors.map((option) => (
                <button
                  aria-label={option.label}
                  aria-pressed={color === option.value}
                  className={`h-9 w-9 rounded-full border-2 ${option.css} ${color === option.value ? 'border-slate-800 ring-2 ring-slate-300' : 'border-white'}`}
                  key={option.value}
                  onClick={() => setColor(option.value)}
                  type="button"
                />
              ))}
            </div>
          </fieldset>
        )}
        {mode === 'screenshot' && (
          <div>
            <label className={labelClass} htmlFor="lore-image">Imagen</label>
            <input accept="image/*" className={fieldClass} id="lore-image" onChange={(event) => setImage(event.target.files?.[0] ?? null)} required={!initial?.imagen_url} type="file" />
            {initial?.imagen_url && <p className="mt-1 text-xs text-slate-500">La imagen actual se conserva si no seleccionas otra.</p>}
          </div>
        )}
        <p className="text-xs leading-5 text-slate-500">
          El RPC de lore oculta automáticamente la información que el personaje seleccionado no conoce.
        </p>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          {initial ? (
            <button className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" disabled={busy} onClick={archive} type="button">Archivar</button>
          ) : <span />}
          <div className="flex gap-2">
            <button className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100" onClick={onClose} type="button">Cancelar</button>
            <button className="rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-60" disabled={busy} type="submit">{busy ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
