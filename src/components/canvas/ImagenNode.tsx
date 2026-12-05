import { memo } from 'react'
import type { NodeProps } from '@xyflow/react'
import type { CanvasFlowNode } from '../../types/canvas'

function ImagenNodeView({ id, data, selected }: NodeProps<CanvasFlowNode>) {
  if (!data.imageUrl) return null

  return (
    <button
      className={`cursor-zoom-in border-[9px] border-white bg-white p-1 shadow-[0_8px_22px_-9px_rgba(47,36,23,0.6)] transition hover:rotate-1 hover:shadow-xl ${
        selected ? 'ring-2 ring-amber-800' : ''
      }`}
      onClick={() => data.onOpen?.(id)}
      type="button"
    >
      <img alt={data.title} className="h-40 w-44 object-cover" loading="lazy" src={data.imageUrl} />
      <span className="block max-w-44 truncate pt-2 text-center font-serif text-xs text-slate-600">{data.title}</span>
    </button>
  )
}

export const ImagenNode = memo(ImagenNodeView)
