import type { Edge, Node } from '@xyflow/react'
import type {
  LoreEntrada,
  LoreParaPersonaje,
  Personaje,
  Relacion,
} from './domain'

export type CanvasNodeKind =
  | 'character'
  | 'postit'
  | 'screenshot'
  | 'etiqueta'
  | 'image'

export type CanvasNodeData = {
  title: string
  kind: CanvasNodeKind
  character?: Personaje
  lore?: LoreEntrada | LoreParaPersonaje
  imageUrl?: string | null
  isSecret?: boolean
  onOpen?: (id: string) => void
}

export type CanvasFlowNode = Node<CanvasNodeData, CanvasNodeKind>

export type CanvasEdgeData = {
  relation: Relacion
  editMode: boolean
  onArchive?: (relation: Relacion) => void
}

export type CanvasFlowEdge = Edge<CanvasEdgeData>
