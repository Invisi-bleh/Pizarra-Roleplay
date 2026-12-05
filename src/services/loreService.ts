import { supabase } from '../lib/supabaseClient'
import type { LoreParaPersonaje } from '../types'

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
