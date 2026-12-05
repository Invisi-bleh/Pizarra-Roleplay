import { supabase } from '../lib/supabaseClient'
import type {
  ActualizarLore,
  LoreEntrada,
  LoreParaPersonaje,
  NuevoLore,
} from '../types'

export interface LoreFilters {
  personajeId?: string | null
  fechaDesde?: string | null
  fechaHasta?: string | null
}

export async function getLoreForCharacter(
  pizarraId: string,
  filters: LoreFilters = {},
): Promise<LoreParaPersonaje[]> {
  const { data, error } = await supabase.rpc(
    'obtener_lore_para_personaje',
    {
      p_pizarra_id: pizarraId,
      p_personaje_id: filters.personajeId ?? null,
      p_fecha_desde: filters.fechaDesde ?? null,
      p_fecha_hasta: filters.fechaHasta ?? null,
    },
  )

  if (error) {
    throw error
  }

  return data
}

export async function createLoreEntry(input: NuevoLore): Promise<LoreEntrada> {
  const { data: authData, error: authError } = await supabase.auth.getUser()

  if (authError) {
    throw authError
  }

  if (!authData.user) {
    throw new Error('Se requiere una sesión para crear una entrada de lore.')
  }

  const { data, error } = await supabase
    .from('lore_entradas')
    .insert({ ...input, creador_id: authData.user.id })
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function listEditableLore(pizarraId: string): Promise<LoreEntrada[]> {
  const { data, error } = await supabase
    .from('lore_entradas')
    .select('*')
    .eq('pizarra_id', pizarraId)
    .eq('eliminado', false)
    .order('created_at', { ascending: true })

  if (error) {
    throw error
  }

  return data
}

export async function updateLoreEntry(
  pizarraId: string,
  loreId: string,
  updates: ActualizarLore,
): Promise<LoreEntrada> {
  const { data, error } = await supabase
    .from('lore_entradas')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', loreId)
    .eq('eliminado', false)
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function updateLorePosition(
  pizarraId: string,
  loreId: string,
  position: Pick<LoreEntrada, 'pos_x' | 'pos_y'>,
): Promise<void> {
  const { error } = await supabase
    .from('lore_entradas')
    .update({ ...position, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', loreId)
    .eq('eliminado', false)

  if (error) {
    throw error
  }
}

export async function archiveLoreEntry(
  pizarraId: string,
  loreId: string,
): Promise<void> {
  const { error } = await supabase
    .from('lore_entradas')
    .update({ eliminado: true, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', loreId)
    .eq('eliminado', false)

  if (error) {
    throw error
  }
}
