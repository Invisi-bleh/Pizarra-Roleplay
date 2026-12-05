import type { LoreEntrada, LoreParaPersonaje, Personaje } from '../../types'
import { Modal } from './Modal'

interface NodeDetailModalProps {
  character?: Personaje
  lore?: LoreEntrada | LoreParaPersonaje
  imageUrl?: string | null
  onClose: () => void
  onEdit?: () => void
}

export function NodeDetailModal({
  character,
  lore,
  imageUrl,
  onClose,
  onEdit,
}: NodeDetailModalProps) {
  if (character) {
    return (
      <Modal onClose={onClose} title={character.nombre_ic} wide>
        <div className="grid gap-6 sm:grid-cols-[220px_1fr]">
          <div className="space-y-3">
            {character.avatar_url ? (
              <img alt={`Retrato de ${character.nombre_ic}`} className="w-full rounded-xl object-cover shadow" loading="lazy" src={character.avatar_url} />
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-xl bg-[#eee5d4] font-serif text-6xl text-amber-800">{character.nombre_ic.charAt(0)}</div>
            )}
            {character.fanart_url && <img alt={`Fanart de ${character.nombre_ic}`} className="w-full rounded-xl object-cover" loading="lazy" src={character.fanart_url} />}
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-amber-800">{character.faccion}</p>
            <p className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">{character.estado_ic}</p>
            <p className="mt-5 text-sm leading-6 text-slate-600">Ficha de personaje de Aldea Roleplay.</p>
            {onEdit && <button className="mt-6 rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-900" onClick={onEdit} type="button">Editar ficha</button>}
          </div>
        </div>
      </Modal>
    )
  }

  if (lore) {
    const secret = 'es_secreto' in lore && lore.es_secreto
    return (
      <Modal onClose={onClose} title={secret ? 'Información IC protegida' : lore.titulo} wide>
        <div className="space-y-4">
          {imageUrl && !secret && <img alt={lore.titulo} className="max-h-[55vh] w-full rounded-xl bg-slate-100 object-contain" loading="lazy" src={imageUrl} />}
          {secret ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center text-sm leading-6 text-amber-950">
              Este personaje todavía no conoce este hecho. El título, el contenido y las imágenes ocultas no se muestran.
            </div>
          ) : (
            <>
              {lore.fecha_ic && <time className="block text-xs font-semibold uppercase tracking-wide text-slate-500">{lore.fecha_ic}</time>}
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{lore.contenido}</p>
              {onEdit && <button className="rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-900" onClick={onEdit} type="button">Editar elemento</button>}
            </>
          )}
        </div>
      </Modal>
    )
  }

  return (
    <Modal onClose={onClose} title="Imagen">
      {imageUrl && <img alt="Imagen ampliada" className="max-h-[75vh] w-full rounded-xl object-contain" loading="lazy" src={imageUrl} />}
    </Modal>
  )
}
