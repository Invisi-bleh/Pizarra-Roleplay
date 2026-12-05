import { useEffect, useMemo } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { CalendarDays, Clock3 } from 'lucide-react'
import { CustomEdge } from './CustomEdge'
import { EtiquetaNode } from './EtiquetaNode'
import { ImagenNode } from './ImagenNode'
import { PolaroidNode } from './PolaroidNode'
import { PostItNode } from './PostItNode'
import { ScreenshotNode } from './ScreenshotNode'
import type { CanvasFlowEdge, CanvasFlowNode } from '../../types/canvas'
import type { LoreEntrada, LoreParaPersonaje, Personaje, Relacion } from '../../types'

interface BoardCanvasProps {
  characters: Personaje[]
  lore: Array<LoreEntrada | LoreParaPersonaje>
  relations: Relacion[]
  editMode: boolean
  onOpenNode: (nodeId: string) => void
  onPositionSave: (node: CanvasFlowNode) => void
  onArchiveRelation: (relation: Relacion) => void
}

const nodeTypes: NodeTypes = {
  character: PolaroidNode,
  postit: PostItNode,
  screenshot: ScreenshotNode,
  etiqueta: EtiquetaNode,
  image: ImagenNode,
}

const edgeTypes = { relation: CustomEdge }

function isSecretLore(lore: LoreEntrada | LoreParaPersonaje): boolean {
  return 'es_secreto' in lore && lore.es_secreto
}

function BoardCanvas({
  characters,
  lore,
  relations,
  editMode,
  onOpenNode,
  onPositionSave,
  onArchiveRelation,
}: BoardCanvasProps) {
  const sortedLore = useMemo(
    () =>
      [...lore].sort((a, b) => {
        if (!a.fecha_ic) return b.fecha_ic ? 1 : a.created_at.localeCompare(b.created_at)
        if (!b.fecha_ic) return -1
        return a.fecha_ic.localeCompare(b.fecha_ic)
      }),
    [lore],
  )

  const initialNodes = useMemo<CanvasFlowNode[]>(() => {
    const characterNodes: CanvasFlowNode[] = characters.flatMap((character, index) => {
      const base = {
        x: character.pos_x !== 0 || character.pos_y !== 0 ? character.pos_x : 1060,
        y: character.pos_x !== 0 || character.pos_y !== 0
          ? character.pos_y
          : 100 + index * 240,
      }
      const nodes: CanvasFlowNode[] = [
        {
          id: `character:${character.id}`,
          type: 'character',
          position: base,
          data: {
            title: character.nombre_ic,
            kind: 'character',
            character,
            onOpen: onOpenNode,
          },
        },
      ]

      if (character.fanart_url) {
        nodes.push({
          id: `image:${character.id}`,
          type: 'image',
          position: { x: base.x + 250, y: base.y + 20 },
          draggable: false,
          data: {
            title: `Fanart · ${character.nombre_ic}`,
            kind: 'image',
            character,
            imageUrl: character.fanart_url,
            onOpen: onOpenNode,
          },
        })
      }
      return nodes
    })

    const loreNodes: CanvasFlowNode[] = sortedLore.map((entry, index) => {
      const type = entry.tipo_elemento === 'etiqueta'
        ? 'etiqueta'
        : entry.tipo_elemento === 'screenshot'
          ? 'screenshot'
          : 'postit'
      const position = entry.pos_x !== 0 || entry.pos_y !== 0
        ? { x: entry.pos_x, y: entry.pos_y }
        : { x: 230 + (index % 2) * 350, y: 90 + index * 210 }

      return {
        id: `lore:${entry.id}`,
        type,
        position,
        data: {
          title: entry.titulo,
          kind: type,
          lore: entry,
          isSecret: isSecretLore(entry),
          onOpen: onOpenNode,
        },
      }
    })

    return [...characterNodes, ...loreNodes]
  }, [characters, onOpenNode, sortedLore])

  const initialEdges = useMemo<CanvasFlowEdge[]>(
    () =>
      relations
        .filter((relation) =>
          characters.some((character) => character.id === relation.origen_id) &&
          characters.some((character) => character.id === relation.destino_id),
        )
        .map((relation) => ({
          id: `relation:${relation.id}`,
          source: `character:${relation.origen_id}`,
          target: `character:${relation.destino_id}`,
          type: 'relation',
          data: { relation, editMode, onArchive: onArchiveRelation },
          animated: false,
        })),
    [characters, editMode, onArchiveRelation, relations],
  )

  const [nodes, setNodes, onNodesChange] = useNodesState<CanvasFlowNode>(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<CanvasFlowEdge>(initialEdges)

  useEffect(() => setNodes(initialNodes), [initialNodes, setNodes])
  useEffect(() => setEdges(initialEdges), [initialEdges, setEdges])

  return (
    <main className="fixed inset-x-0 bottom-0 top-[76px] overflow-hidden bg-[#d8c6a5]">
      <aside className="absolute inset-y-0 left-0 z-10 flex w-[184px] flex-col border-r border-[#bca987] bg-[#f3ead8]/95 shadow-[4px_0_16px_-12px_rgba(54,41,20,0.65)] backdrop-blur-sm sm:w-[210px]">
        <div className="border-b border-[#d8cbb5] px-4 py-4">
          <div className="flex items-center gap-2 font-serif text-sm font-bold text-amber-950">
            <Clock3 size={17} /> Cronología IC
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Más antiguo arriba · reciente abajo</p>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <div className="absolute bottom-5 left-[22px] top-5 w-px bg-amber-700/40" />
          {sortedLore.length === 0 ? (
            <div className="relative z-10 rounded-lg bg-white/70 p-3 text-xs leading-5 text-slate-500">
              No hay eventos visibles para este personaje.
            </div>
          ) : (
            <ol className="relative space-y-3">
              {sortedLore.map((entry) => (
                <li className="relative pl-7" key={entry.id}>
                  <span className="absolute left-[13px] top-2 h-2.5 w-2.5 rounded-full border-2 border-amber-800 bg-[#f3ead8]" />
                  <div className="rounded-lg border border-[#e1d5c1] bg-white/80 px-2.5 py-2 shadow-sm">
                    <p className="line-clamp-2 text-xs font-semibold leading-4 text-slate-700">{isSecretLore(entry) ? '🔒 Evento secreto' : entry.titulo}</p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                      <CalendarDays size={11} />
                      {entry.fecha_ic || 'Fecha desconocida'}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="border-t border-[#d8cbb5] px-3 py-2 text-[10px] text-slate-500">
          {editMode ? 'Modo edición' : 'Modo lectura · Anti-metagaming activo'}
        </div>
      </aside>
      <div className="absolute inset-0 left-[184px] sm:left-[210px]">
        <ReactFlow<CanvasFlowNode, CanvasFlowEdge>
          edges={edges}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{ padding: 0.18 }}
          minZoom={0.15}
          nodes={nodes}
          nodeTypes={nodeTypes}
          nodesDraggable={editMode}
          onEdgesChange={onEdgesChange}
          onNodeDragStop={(_, node) => onPositionSave(node)}
          onNodesChange={onNodesChange}
          onlyRenderVisibleElements={true}
          proOptions={{ hideAttribution: true }}
          nodesConnectable={false}
          snapToGrid
          snapGrid={[16, 16]}
        >
          <Background color="#a58d68" gap={22} size={1} variant={BackgroundVariant.Dots} />
          <Controls className="!overflow-hidden !rounded-xl !border-[#d2c2a8] !bg-white/90 !shadow-lg" />
          <MiniMap
            className="!overflow-hidden !rounded-xl !border !border-[#cbb896] !bg-[#f7f0e2]/90 !shadow-lg"
            maskColor="rgba(75, 58, 31, 0.12)"
            nodeColor={(node) => node.type === 'character' ? '#b7791f' : '#e8b94f'}
          />
        </ReactFlow>
      </div>
    </main>
  )
}

export default BoardCanvas
