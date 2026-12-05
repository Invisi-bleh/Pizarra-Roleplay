import {
  BookOpen,
  ChevronDown,
  LockKeyhole,
  LogOut,
  Plus,
  PanelsTopLeft,
  UnlockKeyhole,
} from 'lucide-react'
import type { Personaje, Pizarra } from '../../types'

interface TopBarProps {
  boards: Pizarra[]
  activeBoardId: string
  characters: Personaje[]
  selectedCharacterId: string
  displayName: string
  avatarUrl?: string
  editMode: boolean
  onBoardChange: (id: string) => void
  onCharacterChange: (id: string) => void
  onAddElement: () => void
  onToggleEdit: () => void
  onSignOut: () => void
  onCreateBoard: () => void
}

const selectClass =
  'min-w-0 appearance-none rounded-lg border border-[#ded4c2] bg-white py-2 pl-3 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-amber-700'

export function TopBar({
  boards,
  activeBoardId,
  characters,
  selectedCharacterId,
  displayName,
  avatarUrl,
  editMode,
  onBoardChange,
  onCharacterChange,
  onAddElement,
  onToggleEdit,
  onSignOut,
  onCreateBoard,
}: TopBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#d9cdb8] bg-[#fffdf8]/95 shadow-sm backdrop-blur">
      <div className="flex min-h-[76px] items-center gap-3 px-4 py-3 lg:px-6">
        <div className="hidden shrink-0 items-center gap-2 text-amber-900 sm:flex">
          <BookOpen size={22} />
          <span className="hidden font-serif text-sm font-bold xl:inline">
            Wikipedia de Pizarra Virtual
            <span className="ml-1 font-normal text-slate-500">· Aldea Roleplay</span>
          </span>
        </div>
        <div className="relative min-w-[145px] flex-1 sm:flex-none">
          <select
            aria-label="Pizarra activa"
            className={`${selectClass} w-full`}
            onChange={(event) => onBoardChange(event.target.value)}
            value={activeBoardId}
          >
            {boards.length === 0 && <option value="">Sin pizarras</option>}
            {boards.map((board) => (
              <option key={board.id} value={board.id}>{board.nombre}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
        </div>
        <button
          aria-label="Crear una pizarra"
          className="shrink-0 rounded-lg border border-[#ded4c2] bg-white p-2 text-amber-900 hover:bg-amber-50"
          onClick={onCreateBoard}
          title="Crear pizarra"
          type="button"
        >
          <PanelsTopLeft size={17} />
        </button>
        <div className="relative min-w-[150px] flex-1 lg:max-w-[245px]">
          <select
            aria-label="Viendo como personaje"
            className={`${selectClass} w-full`}
            disabled={!activeBoardId}
            onChange={(event) => onCharacterChange(event.target.value)}
            value={selectedCharacterId}
          >
            <option value="">Viendo como: OOC</option>
            {characters.map((character) => (
              <option key={character.id} value={character.id}>
                Viendo como: {character.nombre_ic}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            className="hidden items-center gap-2 rounded-lg bg-amber-800 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-50 sm:flex"
            disabled={!editMode || !activeBoardId}
            onClick={onAddElement}
            type="button"
          >
            <Plus size={17} /> Elemento
          </button>
          <button
            aria-label={editMode ? 'Bloquear edición' : 'Desbloquear edición'}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              editMode
                ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            onClick={onToggleEdit}
            type="button"
          >
            {editMode ? <UnlockKeyhole size={17} /> : <LockKeyhole size={17} />}
            <span className="hidden md:inline">{editMode ? 'Edición' : 'Lectura'}</span>
          </button>
          <div className="hidden h-8 w-px bg-slate-200 sm:block" />
          <div className="hidden items-center gap-2 sm:flex">
            {avatarUrl ? (
              <img alt="" className="h-8 w-8 rounded-full object-cover" loading="lazy" src={avatarUrl} />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-800">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="max-w-28 truncate text-sm font-medium text-slate-700">{displayName}</span>
          </div>
          <button
            aria-label="Cerrar sesión"
            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
            onClick={onSignOut}
            title="Cerrar sesión"
            type="button"
          >
            <LogOut size={18} />
          </button>
          <button
            aria-label="Añadir elemento"
            className="rounded-lg bg-amber-800 p-2 text-white sm:hidden"
            disabled={!editMode || !activeBoardId}
            onClick={onAddElement}
            type="button"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
