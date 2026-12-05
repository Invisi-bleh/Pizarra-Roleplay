import { useState } from 'react'
import { archiveCharacter, createCharacter, updateCharacter } from '../../services/characterService'
import { uploadImage } from '../../services/storageService'
import type { EstadoIC, Personaje, Pizarra } from '../../types'
import { Modal } from './Modal'

interface CharacterModalProps {
  board: Pizarra
  initial?: Personaje
  onClose: () => void
  onSaved: () => Promise<void>
}

const statuses: EstadoIC[] = [
  'Activo',
  'Hospitalizado',
  'Secuestrado',
  'Fuera de la ciudad',
  'Muerto',
]

const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-700'
const fieldClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100'

export function CharacterModal({
  board,
  initial,
  onClose,
  onSaved,
}: CharacterModalProps) {
  const [name, setName] = useState(initial?.nombre_ic ?? '')
  const [faction, setFaction] = useState(initial?.faccion ?? '')
  const [status, setStatus] = useState<EstadoIC>(initial?.estado_ic ?? 'Activo')
  const [avatar, setAvatar] = useState<File | null>(null)
  const [fanart, setFanart] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      const avatarUrl = avatar
        ? (await uploadImage(board.id, 'avatares', avatar)).publicUrl
        : initial?.avatar_url
      const fanartUrl = fanart
        ? (await uploadImage(board.id, 'fanarts', fanart)).publicUrl
        : initial?.fanart_url
      const values = {
        nombre_ic: name.trim(),
        faccion: faction.trim(),
        estado_ic: status,
        avatar_url: avatarUrl ?? null,
        fanart_url: fanartUrl ?? null,
      }

      if (initial) {
        await updateCharacter(board.id, initial.id, values)
      } else {
        await createCharacter({
          pizarra_id: board.id,
          ...values,
          pos_x: 100 + Math.round(Math.random() * 250),
          pos_y: 120 + Math.round(Math.random() * 250),
        })
      }
      await onSaved()
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar el personaje.')
    } finally {
      setBusy(false)
    }
  }

  async function archive() {
    if (!initial || !window.confirm(`¿Archivar a ${initial.nombre_ic}?`)) return
    setBusy(true)
    setError('')
    try {
      await archiveCharacter(board.id, initial.id)
      await onSaved()
      onClose()
    } catch (archiveError) {
      setError(archiveError instanceof Error ? archiveError.message : 'No se pudo archivar el personaje.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} title={initial ? 'Editar personaje' : 'Nuevo personaje'}>
      <form className="space-y-4" onSubmit={submit}>
        <div>
          <label className={labelClass} htmlFor="character-name">Nombre del personaje</label>
          <input className={fieldClass} id="character-name" onChange={(event) => setName(event.target.value)} required value={name} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="character-faction">Facción</label>
            <input className={fieldClass} id="character-faction" onChange={(event) => setFaction(event.target.value)} required value={faction} />
          </div>
          <div>
            <label className={labelClass} htmlFor="character-status">Estado IC</label>
            <select className={fieldClass} id="character-status" onChange={(event) => setStatus(event.target.value as EstadoIC)} value={status}>
              {statuses.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="character-avatar">Avatar</label>
            <input accept="image/*" className={fieldClass} id="character-avatar" onChange={(event) => setAvatar(event.target.files?.[0] ?? null)} type="file" />
          </div>
          <div>
            <label className={labelClass} htmlFor="character-fanart">Fanart</label>
            <input accept="image/*" className={fieldClass} id="character-fanart" onChange={(event) => setFanart(event.target.files?.[0] ?? null)} type="file" />
          </div>
        </div>
        <p className="text-xs text-slate-500">Las imágenes se optimizan a WebP antes de subirlas.</p>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          {initial ? (
            <button className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" disabled={busy} onClick={archive} type="button">Archivar</button>
          ) : <span />}
          <div className="flex gap-2">
            <button className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100" onClick={onClose} type="button">Cancelar</button>
            <button className="rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-60" disabled={busy} type="submit">{busy ? 'Guardando…' : 'Guardar personaje'}</button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
