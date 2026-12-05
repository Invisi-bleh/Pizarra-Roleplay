import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { Image as ImageIcon } from 'lucide-react'
import type { NodeProps } from '@xyflow/react'
import type { CanvasFlowNode } from '../../types/canvas'

function ScreenshotNodeView({ id, data, selected }: NodeProps<CanvasFlowNode>) {
  const lore = data.lore
  if (!lore) return null

  return (
    <button
      className={`w-64 rotate-[1deg] cursor-zoom-in border-[10px] border-white bg-white pb-3 text-left shadow-[0_8px_20px_-8px_rgba(47,36,23,0.55)] transition hover:rotate-0 hover:shadow-xl ${
        selected ? 'ring-2 ring-amber-800' : ''
      }`}
      onClick={() => data.onOpen?.(id)}
      type="button"
    >
      {lore.imagen_url ? (
        <img alt={lore.titulo} className="h-40 w-full object-cover" loading="lazy" src={lore.imagen_url} />
      ) : (
        <div className="flex h-40 items-center justify-center bg-slate-100 text-slate-400">
          <ImageIcon size={34} />
        </div>
      )}
      <span className="mt-2 block truncate px-1 text-center font-serif text-sm font-bold text-slate-700">{lore.titulo}</span>
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Left} type="target" />
      <Handle className="!border-amber-900 !bg-amber-700" position={Position.Right} type="source" />
    </button>
  )
}

export const ScreenshotNode = memo(ScreenshotNodeView)
