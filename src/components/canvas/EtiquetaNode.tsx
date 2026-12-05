import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'
import type { CanvasFlowNode } from '../../types/canvas'

const tagColor: Record<string, string> = {
  amarillo: 'border-amber-500 bg-amber-100 text-amber-950',
  rosa: 'border-rose-500 bg-rose-100 text-rose-950',
  azul: 'border-sky-500 bg-sky-100 text-sky-950',
  verde: 'border-emerald-500 bg-emerald-100 text-emerald-950',
}

function EtiquetaNodeView({ id, data, selected }: NodeProps<CanvasFlowNode>) {
  const lore = data.lore
  if (!lore) return null

  return (
    <button
      className={`relative cursor-pointer rounded-md border-l-8 px-4 py-2 shadow-md transition hover:-translate-y-0.5 ${
        tagColor[lore.color] ?? tagColor.amarillo
      } ${selected ? 'ring-2 ring-slate-700' : ''}`}
      onClick={() => data.onOpen?.(id)}
      type="button"
    >
      <span className="font-bold">{lore.titulo}</span>
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Left} type="target" />
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Right} type="source" />
    </button>
  )
}

export const EtiquetaNode = memo(EtiquetaNodeView)
