import { Image, Link2, StickyNote, Tag, UserRound } from 'lucide-react'
import { Modal } from './Modal'

export type AddElementKind = 'character' | 'post_it' | 'screenshot' | 'etiqueta' | 'relation'

interface AddElementModalProps {
  hasCharacters: boolean
  onChoose: (kind: AddElementKind) => void
  onClose: () => void
}

const choices: Array<{
  kind: AddElementKind
  label: string
  description: string
  icon: typeof StickyNote
}> = [
  { kind: 'character', label: 'Personaje', description: 'Añade una ficha polaroid al lienzo.', icon: UserRound },
  { kind: 'post_it', label: 'Post-it', description: 'Escribe un recuerdo o dato IC.', icon: StickyNote },
  { kind: 'screenshot', label: 'Imagen / screenshot', description: 'Sube una imagen optimizada a WebP.', icon: Image },
  { kind: 'etiqueta', label: 'Etiqueta', description: 'Añade una etiqueta de color.', icon: Tag },
  { kind: 'relation', label: 'Vínculo', description: 'Conecta dos personajes.', icon: Link2 },
]

export function AddElementModal({ hasCharacters, onChoose, onClose }: AddElementModalProps) {
  return (
    <Modal onClose={onClose} title="Añadir a la pizarra">
      <div className="grid gap-3 sm:grid-cols-2">
        {choices.map(({ kind, label, description, icon: Icon }) => (
          <button
            className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-amber-500 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={kind === 'relation' && !hasCharacters}
            key={kind}
            onClick={() => onChoose(kind)}
            type="button"
          >
            <span className="rounded-lg bg-amber-100 p-2 text-amber-900"><Icon size={19} /></span>
            <span>
              <span className="block font-semibold text-slate-800">{label}</span>
              <span className="mt-1 block text-xs leading-4 text-slate-500">{description}</span>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  )
}
