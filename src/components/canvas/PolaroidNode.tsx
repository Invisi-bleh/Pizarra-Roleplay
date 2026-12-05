import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { MapPin } from 'lucide-react'
import type { NodeProps } from '@xyflow/react'
import type { CanvasFlowNode } from '../../types/canvas'

const statusColor: Record<string, string> = {
  Activo: 'bg-emerald-600',
  Hospitalizado: 'bg-amber-600',
  Secuestrado: 'bg-orange-700',
  'Fuera de la ciudad': 'bg-sky-700',
  Muerto: 'bg-slate-700',
}

function PolaroidNodeView({ id, data, selected }: NodeProps<CanvasFlowNode>) {
  const character = data.character
  if (!character) return null

  return (
    <div
      className={`relative w-48 cursor-pointer rounded-sm bg-white p-2 pb-10 shadow-[0_8px_20px_-8px_rgba(47,36,23,0.6)] transition-transform hover:-rotate-1 hover:shadow-xl ${
        selected ? 'ring-2 ring-amber-700' : ''
      }`}
      onClick={() => data.onOpen?.(id)}
      title={`Abrir ficha de ${character.nombre_ic}`}
    >
      <MapPin className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 -rotate-12 fill-rose-600 text-rose-800 drop-shadow" size={23} />
      {character.avatar_url ? (
        <img
          alt={`Retrato de ${character.nombre_ic}`}
          className="h-40 w-full object-cover"
          loading="lazy"
          src={character.avatar_url}
        />
      ) : (
        <div className="flex h-40 items-center justify-center bg-[#e8dfd1] font-serif text-5xl text-[#9c8565]">
          {character.nombre_ic.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="px-1 pt-2 text-center">
        <h3 className="font-serif text-lg font-bold text-slate-800">{character.nombre_ic}</h3>
        <p className="text-xs text-slate-500">{character.faccion}</p>
      </div>
      <span className={`absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white ${statusColor[character.estado_ic] ?? 'bg-slate-600'}`}>
        {character.estado_ic}
      </span>
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Left} type="target" />
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Right} type="source" />
    </div>
  )
}

export const PolaroidNode = memo(PolaroidNodeView)
