import { useState } from 'react'
import { createBoard } from '../../services/boardService'
import type { Pizarra } from '../../types'
import { Modal } from './Modal'

interface BoardModalProps {
  onClose: () => void
  onCreated: (board: Pizarra) => Promise<void>
}

export function BoardModal({ onClose, onCreated }: BoardModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const board = await createBoard({ nombre: name.trim(), descripcion: description.trim() || null })
      await onCreated(board)
      onClose()
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'No se pudo crear la pizarra.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} title="Crear pizarra">
      <form className="space-y-4" onSubmit={submit}>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="board-name">Nombre</label>
          <input autoFocus className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" id="board-name" onChange={(event) => setName(event.target.value)} required value={name} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="board-description">Descripción (opcional)</label>
          <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" id="board-description" onChange={(event) => setDescription(event.target.value)} value={description} />
        </div>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100" onClick={onClose} type="button">Cancelar</button>
          <button className="rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60" disabled={busy} type="submit">{busy ? 'Creando…' : 'Crear pizarra'}</button>
        </div>
      </form>
    </Modal>
  )
}
