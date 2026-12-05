import { useState } from 'react'
import { createRelation } from '../../services/relationService'
import type { Personaje, Pizarra, TipoRelacion } from '../../types'
import { Modal } from './Modal'

interface RelationModalProps {
  board: Pizarra
  characters: Personaje[]
  onClose: () => void
  onSaved: () => Promise<void>
}

const relationTypes: TipoRelacion[] = [
  'amistad',
  'pareja',
  'esposos',
  'crush',
  'conocido',
  'enemistad',
]

export function RelationModal({ board, characters, onClose, onSaved }: RelationModalProps) {
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [type, setType] = useState<TipoRelacion>('amistad')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!origin || !destination || origin === destination) {
      setError('Selecciona dos personajes diferentes.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await createRelation({
        pizarra_id: board.id,
        origen_id: origin,
        destino_id: destination,
        tipo: type,
        descripcion: description.trim() || null,
      })
      await onSaved()
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo crear el vínculo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} title="Crear vínculo entre personajes">
      <form className="space-y-4" onSubmit={submit}>
        {[
          { label: 'Personaje de origen', value: origin, change: setOrigin, id: 'relation-origin' },
          { label: 'Personaje de destino', value: destination, change: setDestination, id: 'relation-destination' },
        ].map((field) => (
          <div key={field.id}>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={field.id}>{field.label}</label>
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" id={field.id} onChange={(event) => field.change(event.target.value)} required value={field.value}>
              <option value="">Selecciona un personaje</option>
              {characters.map((character) => <option key={character.id} value={character.id}>{character.nombre_ic}</option>)}
            </select>
          </div>
        ))}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="relation-type">Tipo de relación</label>
          <select className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" id="relation-type" onChange={(event) => setType(event.target.value as TipoRelacion)} value={type}>
            {relationTypes.map((relation) => <option key={relation}>{relation}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="relation-description">Nota opcional</label>
          <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" id="relation-description" onChange={(event) => setDescription(event.target.value)} value={description} />
        </div>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100" onClick={onClose} type="button">Cancelar</button>
          <button className="rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60" disabled={busy} type="submit">{busy ? 'Creando…' : 'Crear vínculo'}</button>
        </div>
      </form>
    </Modal>
  )
}
