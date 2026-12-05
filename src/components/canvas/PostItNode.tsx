import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { LockKeyhole } from 'lucide-react'
import type { NodeProps } from '@xyflow/react'
import type { CanvasFlowNode } from '../../types/canvas'

const noteColor: Record<string, string> = {
  amarillo: 'bg-[#fff2b8]',
  rosa: 'bg-[#f8dce2]',
  azul: 'bg-[#dceefa]',
  verde: 'bg-[#ddf0d7]',
}

function PostItNodeView({ id, data, selected }: NodeProps<CanvasFlowNode>) {
  const lore = data.lore
  if (!lore) return null
  const blocked = data.isSecret ?? ('es_secreto' in lore && lore.es_secreto)

  return (
    <button
      className={`relative block min-h-44 w-52 -rotate-1 cursor-pointer p-4 text-left shadow-[0_8px_18px_-8px_rgba(51,41,26,0.45)] transition hover:rotate-0 hover:shadow-xl ${noteColor[lore.color] ?? noteColor.amarillo} ${
        selected ? 'ring-2 ring-amber-800' : ''
      }`}
      onClick={() => data.onOpen?.(id)}
      type="button"
    >
      <span className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 rotate-2 bg-white/70 shadow-sm" />
      {blocked ? (
        <div className="flex min-h-36 flex-col items-center justify-center gap-2 text-center text-slate-600">
          <LockKeyhole size={24} />
          <span className="font-serif font-bold">{lore.titulo}</span>
          <span className="text-xs">Este personaje aún no conoce este hecho.</span>
        </div>
      ) : (
        <>
          <h3 className="line-clamp-2 font-serif text-lg font-bold leading-tight text-slate-800">{lore.titulo}</h3>
          <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-5 text-slate-700">{lore.contenido}</p>
          {lore.fecha_ic && <time className="mt-3 block text-right text-[11px] font-medium text-slate-500">{lore.fecha_ic}</time>}
        </>
      )}
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Top} type="target" />
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Bottom} type="source" />
    </button>
  )
}

export const PostItNode = memo(PostItNodeView)
