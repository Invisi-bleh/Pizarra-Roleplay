import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import BoardCanvas from './components/canvas/BoardCanvas'
import { AddElementModal, type AddElementKind } from './components/ui/AddElementModal'
import { BoardModal } from './components/ui/BoardModal'
import { CharacterModal } from './components/ui/CharacterModal'
import { LoginScreen } from './components/ui/LoginScreen'
import { LoreModal } from './components/ui/LoreModal'
import { NodeDetailModal } from './components/ui/NodeDetailModal'
import { PINUnlockModal } from './components/ui/PINUnlockModal'
import { RelationModal } from './components/ui/RelationModal'
import { TopBar } from './components/ui/TopBar'
import { archiveRelation, listRelations } from './services/relationService'
import { signOut, getCurrentSession, subscribeToAuthChanges } from './services/authService'
import { listBoards } from './services/boardService'
import { listCharacters, updateCharacterPosition } from './services/characterService'
import {
  getLoreForCharacter,
  listEditableLore,
  updateLorePosition,
} from './services/loreService'
import type { CanvasFlowNode } from './types/canvas'
import type {
  LoreEntrada,
  LoreParaPersonaje,
  Personaje,
  Pizarra,
  Relacion,
} from './types'

type ModalState =
  | { kind: 'add' }
  | { kind: 'board' }
  | { kind: 'character'; character?: Personaje }
  | { kind: 'lore'; mode: 'post_it' | 'screenshot' | 'etiqueta'; lore?: LoreEntrada | LoreParaPersonaje }
  | { kind: 'relation' }
  | { kind: 'detail'; nodeId: string }

function callbackAuthError(): string | null {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const query = new URLSearchParams(window.location.search)
  const description =
    query.get('error_description') ??
    hash.get('error_description') ??
    query.get('error') ??
    hash.get('error')

  if (!description) return null

  return `Discord no autorizó el acceso a la pizarra. Comprueba que tu cuenta esté en la whitelist del servidor y contacta al equipo si el problema continúa. (${description})`
}

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [callbackError] = useState<string | null>(() => callbackAuthError())
  const [authError, setAuthError] = useState<string | null>(callbackError)
  const [boards, setBoards] = useState<Pizarra[]>([])
  const [activeBoardId, setActiveBoardId] = useState('')
  const [characters, setCharacters] = useState<Personaje[]>([])
  const [relations, setRelations] = useState<Relacion[]>([])
  const [lore, setLore] = useState<Array<LoreEntrada | LoreParaPersonaje>>([])
  const [selectedCharacterId, setSelectedCharacterId] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [pinModal, setPinModal] = useState(false)
  const [modal, setModal] = useState<ModalState | null>(null)
  const [loadingBoard, setLoadingBoard] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [dismissedError, setDismissedError] = useState(false)
  const reloadRequest = useRef(0)

  useEffect(() => {
    if (callbackError) {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
    let active = true

    getCurrentSession()
      .then((currentSession) => {
        if (active) setSession(currentSession)
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(error instanceof Error ? error.message : 'No se pudo recuperar la sesión.')
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    const subscription = subscribeToAuthChanges((_event, nextSession) => {
      if (active) {
        setSession(nextSession)
        if (nextSession) {
          setAuthError(null)
        } else {
          setBoards([])
          setActiveBoardId('')
          setCharacters([])
          setRelations([])
          setLore([])
          setSelectedCharacterId('')
          setEditMode(false)
          setLoadingBoard(false)
        }
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [callbackError])

  useEffect(() => {
    if (!session) return

    let active = true
    listBoards()
      .then((result) => {
        if (!active) return
        setBoards(result)
        setActiveBoardId((current) =>
          current && result.some((board) => board.id === current)
            ? current
            : result[0]?.id ?? '',
        )
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'No se pudieron cargar las pizarras.')
      })

    return () => {
      active = false
    }
  }, [session])

  const reloadBoard = useCallback(async () => {
    const requestId = ++reloadRequest.current
    if (!activeBoardId) {
      return
    }

    try {
      await Promise.resolve()
      if (requestId !== reloadRequest.current) return
      setLoadingBoard(true)
      const [nextCharacters, nextRelations, safeLore] = await Promise.all([
        listCharacters(activeBoardId),
        listRelations(activeBoardId),
        getLoreForCharacter(activeBoardId, {
          personajeId: selectedCharacterId || null,
        }),
      ])
      let nextLore: Array<LoreEntrada | LoreParaPersonaje> = safeLore

      if (editMode) {
        const editableLore = await listEditableLore(activeBoardId)
        if (requestId !== reloadRequest.current) return
        const byId = new Map<string, LoreEntrada | LoreParaPersonaje>(
          safeLore.map((entry) => [entry.id, entry]),
        )
        editableLore.forEach((entry) => byId.set(entry.id, entry))
        nextLore = [...byId.values()]
      }

      if (requestId !== reloadRequest.current) return
      setCharacters(nextCharacters)
      setRelations(nextRelations)
      setLore(nextLore)
      setErrorMessage('')
      setDismissedError(false)
    } catch (error) {
      if (requestId === reloadRequest.current) {
        setErrorMessage(error instanceof Error ? error.message : 'No se pudo cargar el contenido de la pizarra.')
      }
    } finally {
      if (requestId === reloadRequest.current) setLoadingBoard(false)
    }
  }, [activeBoardId, editMode, selectedCharacterId])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      if (active) return reloadBoard()
    })
    return () => {
      active = false
      reloadRequest.current += 1
    }
  }, [reloadBoard])

  const activeBoard = boards.find((board) => board.id === activeBoardId)
  const myCharacters = characters.filter(
    (character) => character.propietario_id === session?.user.id,
  )

  async function handleSignOut() {
    try {
      await signOut()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo cerrar la sesión.')
    }
  }

  function chooseElement(kind: AddElementKind) {
    if (kind === 'character') setModal({ kind: 'character' })
    else if (kind === 'relation') setModal({ kind: 'relation' })
    else setModal({ kind: 'lore', mode: kind })
  }

  function openNode(nodeId: string) {
    const [kind, id] = nodeId.split(':', 2)

    if (kind === 'character') {
      const character = characters.find((item) => item.id === id)
      if (!character) return
      if (editMode && character.propietario_id === session?.user.id) {
        setModal({ kind: 'character', character })
      } else {
        setModal({ kind: 'detail', nodeId })
      }
      return
    }

    if (kind === 'lore') {
      const entry = lore.find((item) => item.id === id)
      if (!entry) return
      if (
        editMode &&
        'creador_id' in entry &&
        entry.creador_id === session?.user.id
      ) {
        setModal({
          kind: 'lore',
          mode: entry.tipo_elemento,
          lore: entry,
        })
      } else {
        setModal({ kind: 'detail', nodeId })
      }
      return
    }

    setModal({ kind: 'detail', nodeId })
  }

  async function saveNodePosition(node: CanvasFlowNode) {
    try {
      if (node.type === 'character' && node.id.startsWith('character:')) {
        const id = node.id.slice('character:'.length)
        await updateCharacterPosition(activeBoardId, id, {
          pos_x: node.position.x,
          pos_y: node.position.y,
        })
      } else if (node.id.startsWith('lore:')) {
        const id = node.id.slice('lore:'.length)
        await updateLorePosition(activeBoardId, id, {
          pos_x: node.position.x,
          pos_y: node.position.y,
        })
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo guardar la posición del elemento.')
      void reloadBoard()
    }
  }

  async function handleArchiveRelation(relation: Relacion) {
    if (!window.confirm(`¿Archivar el vínculo «${relation.tipo}»?`)) return
    try {
      await archiveRelation(activeBoardId, relation.id)
      await reloadBoard()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo archivar el vínculo.')
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#eee5d4]">
        <div className="rounded-full border-4 border-amber-900/20 border-t-amber-900 p-4">
          <span className="sr-only">Cargando sesión</span>
        </div>
      </main>
    )
  }

  if (!session) return <LoginScreen authError={authError} />

  const userMetadata = session.user.user_metadata
  const displayName =
    userMetadata.global_name ??
    userMetadata.full_name ??
    userMetadata.name ??
    userMetadata.username ??
    session.user.email ??
    'Jugador'
  const avatarUrl =
    typeof userMetadata.avatar_url === 'string'
      ? userMetadata.avatar_url
      : undefined

  const detailNodeId = modal?.kind === 'detail' ? modal.nodeId : ''
  const detailCharacter =
    detailNodeId.startsWith('character:')
      ? characters.find((character) => character.id === detailNodeId.slice('character:'.length))
      : undefined
  const detailImageCharacter =
    detailNodeId.startsWith('image:')
      ? characters.find((character) => character.id === detailNodeId.slice('image:'.length))
      : undefined
  const detailLore =
    detailNodeId.startsWith('lore:')
      ? lore.find((entry) => entry.id === detailNodeId.slice('lore:'.length))
      : undefined

  return (
    <>
      <TopBar
        activeBoardId={activeBoardId}
        avatarUrl={avatarUrl}
        boards={boards}
        characters={myCharacters}
        displayName={displayName}
        editMode={editMode}
        onAddElement={() => setModal({ kind: 'add' })}
        onBoardChange={(id) => {
          setActiveBoardId(id)
          setSelectedCharacterId('')
        }}
        onCharacterChange={setSelectedCharacterId}
        onCreateBoard={() => setModal({ kind: 'board' })}
        onSignOut={() => void handleSignOut()}
        onToggleEdit={() => {
          if (editMode) setEditMode(false)
          else setPinModal(true)
        }}
        selectedCharacterId={selectedCharacterId}
      />
      {errorMessage && !dismissedError && (
        <div className="fixed left-1/2 top-[84px] z-[70] flex max-w-[90vw] -translate-x-1/2 items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-lg" role="alert">
          <span>{errorMessage}</span>
          <button aria-label="Cerrar aviso" className="font-bold" onClick={() => setDismissedError(true)} type="button">×</button>
        </div>
      )}
      {!activeBoard && (
        <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-amber-200 bg-white/95 p-5 text-center shadow-lg">
          <p className="font-serif text-lg font-bold text-slate-800">Empieza creando tu primera pizarra</p>
          <p className="mt-1 text-sm text-slate-500">El lienzo y sus elementos estarán aislados por pizarra.</p>
          <button className="mt-4 rounded-lg bg-amber-800 px-4 py-2 text-sm font-semibold text-white" onClick={() => setModal({ kind: 'board' })} type="button">Crear pizarra</button>
        </div>
      )}
      {activeBoard && (
        <BoardCanvas
          characters={characters}
          editMode={editMode}
          lore={lore}
          onArchiveRelation={(relation) => void handleArchiveRelation(relation)}
          onOpenNode={openNode}
          onPositionSave={(node) => void saveNodePosition(node)}
          relations={relations}
        />
      )}
      {loadingBoard && (
        <div className="fixed bottom-4 right-4 z-40 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-600 shadow">
          Actualizando pizarra…
        </div>
      )}
      {pinModal && (
        <PINUnlockModal
          onClose={() => setPinModal(false)}
          onUnlock={() => {
            setPinModal(false)
            setEditMode(true)
          }}
        />
      )}
      {modal?.kind === 'add' && (
        <AddElementModal
          hasCharacters={characters.length > 1}
          onChoose={chooseElement}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === 'board' && (
        <BoardModal
          onClose={() => setModal(null)}
          onCreated={async (board) => {
            setBoards((current) => [...current, board])
            setActiveBoardId(board.id)
            setSelectedCharacterId('')
          }}
        />
      )}
      {modal?.kind === 'character' && activeBoard && (
        <CharacterModal
          board={activeBoard}
          initial={modal.character}
          onClose={() => setModal(null)}
          onSaved={reloadBoard}
        />
      )}
      {modal?.kind === 'lore' && activeBoard && (
        <LoreModal
          board={activeBoard}
          initial={modal.lore}
          mode={modal.mode}
          onClose={() => setModal(null)}
          onSaved={reloadBoard}
        />
      )}
      {modal?.kind === 'relation' && activeBoard && (
        <RelationModal
          board={activeBoard}
          characters={characters}
          onClose={() => setModal(null)}
          onSaved={reloadBoard}
        />
      )}
      {modal?.kind === 'detail' && (
        <NodeDetailModal
          character={detailCharacter ?? detailImageCharacter}
          imageUrl={detailImageCharacter?.fanart_url}
          lore={detailLore}
          onClose={() => setModal(null)}
          onEdit={
            detailCharacter && editMode && detailCharacter.propietario_id === session.user.id
              ? () => setModal({ kind: 'character', character: detailCharacter })
              : detailLore && editMode && 'creador_id' in detailLore && detailLore.creador_id === session.user.id
                ? () => setModal({ kind: 'lore', mode: detailLore.tipo_elemento, lore: detailLore })
                : undefined
          }
        />
      )}
    </>
  )
}

export default App
