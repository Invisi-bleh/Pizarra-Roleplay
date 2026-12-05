import { supabase } from '../lib/supabaseClient'
import type { NuevaRelacion, Relacion } from '../types'

export async function listRelations(pizarraId: string): Promise<Relacion[]> {
  const { data, error } = await supabase
    .from('relaciones')
    .select('*')
    .eq('pizarra_id', pizarraId)
    .eq('eliminado', false)

  if (error) {
    throw error
  }

  return data
}

export async function createRelation(input: NuevaRelacion): Promise<Relacion> {
  const { data: authData, error: authError } = await supabase.auth.getUser()

  if (authError) {
    throw authError
  }

  if (!authData.user) {
    throw new Error('Se requiere una sesión para crear una relación.')
  }

  const { data, error } = await supabase
    .from('relaciones')
    .insert({ ...input, creador_id: authData.user.id })
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function archiveRelation(
  pizarraId: string,
  relationId: string,
): Promise<void> {
  const { error } = await supabase
    .from('relaciones')
    .update({ eliminado: true, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', relationId)
    .eq('eliminado', false)

  if (error) {
    throw error
  }
}
