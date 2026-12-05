import { supabase } from '../lib/supabaseClient'
import type {
  ActualizarPersonaje,
  NuevoPersonaje,
  Personaje,
} from '../types'

export async function listCharacters(pizarraId: string): Promise<Personaje[]> {
  const { data, error } = await supabase
    .from('personajes')
    .select('*')
    .eq('pizarra_id', pizarraId)
    .eq('eliminado', false)
    .order('created_at', { ascending: true })

  if (error) {
    throw error
  }

  return data
}

export async function createCharacter(
  input: NuevoPersonaje,
): Promise<Personaje> {
  const { data: authData, error: authError } = await supabase.auth.getUser()

  if (authError) {
    throw authError
  }

  if (!authData.user) {
    throw new Error('Se requiere una sesión para crear un personaje.')
  }

  const { data, error } = await supabase
    .from('personajes')
    .insert({ ...input, propietario_id: authData.user.id })
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function updateCharacter(
  pizarraId: string,
  personajeId: string,
  updates: ActualizarPersonaje,
): Promise<Personaje> {
  const { data, error } = await supabase
    .from('personajes')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', personajeId)
    .eq('eliminado', false)
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function updateCharacterPosition(
  pizarraId: string,
  personajeId: string,
  position: Pick<Personaje, 'pos_x' | 'pos_y'>,
): Promise<void> {
  const { error } = await supabase
    .from('personajes')
    .update({ ...position, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', personajeId)
    .eq('eliminado', false)

  if (error) {
    throw error
  }
}

export async function archiveCharacter(
  pizarraId: string,
  personajeId: string,
): Promise<void> {
  const { error } = await supabase
    .from('personajes')
    .update({ eliminado: true, updated_at: new Date().toISOString() })
    .eq('pizarra_id', pizarraId)
    .eq('id', personajeId)
    .eq('eliminado', false)

  if (error) {
    throw error
  }
}
