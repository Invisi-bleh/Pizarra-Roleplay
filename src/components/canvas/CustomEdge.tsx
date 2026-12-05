import { memo } from 'react'
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react'
import { X } from 'lucide-react'
import type { CanvasFlowEdge } from '../../types/canvas'

const relationshipStyle: Record<string, { stroke: string; dashed?: boolean }> = {
  amistad: { stroke: '#3b82f6' },
  conocido: { stroke: '#3b82f6' },
  pareja: { stroke: '#ec4899' },
  crush: { stroke: '#ec4899' },
  esposos: { stroke: '#22c55e' },
  enemistad: { stroke: '#ef4444', dashed: true },
}

function CustomEdgeView(props: EdgeProps<CanvasFlowEdge>) {
  const [path, labelX, labelY] = getBezierPath(props)
  const relation = props.data?.relation
  const style = relationshipStyle[relation?.tipo ?? ''] ?? { stroke: '#64748b' }

  return (
    <>
      <BaseEdge
        path={path}
        markerEnd={props.markerEnd}
        style={{
          ...props.style,
          stroke: style.stroke,
          strokeWidth: 2.5,
          strokeDasharray: style.dashed ? '7 5' : undefined,
        }}
      />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border border-white/80 bg-white/90 px-2 py-1 text-[10px] font-bold capitalize text-slate-700 shadow-sm"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)` }}
        >
          {relation?.tipo}
          {props.data?.editMode && relation && (
            <button
              aria-label="Archivar vínculo"
              className="ml-1 rounded-full text-slate-400 hover:text-red-600"
              onClick={() => props.data?.onArchive?.(relation)}
              type="button"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

export const CustomEdge = memo(CustomEdgeView)
