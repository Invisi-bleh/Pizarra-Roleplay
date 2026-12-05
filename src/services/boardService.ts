import { supabase } from '../lib/supabaseClient'
import type { NuevaPizarra, Pizarra } from '../types'

export async function listBoards(): Promise<Pizarra[]> {
  const { data, error } = await supabase
    .from('pizarras')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) {
    throw error
  }

  return data
}

export async function createBoard(input: NuevaPizarra): Promise<Pizarra> {
  const { data: authData, error: authError } = await supabase.auth.getUser()

  if (authError) {
    throw authError
  }

  if (!authData.user) {
    throw new Error('Se requiere una sesión para crear una pizarra.')
  }

  const { data, error } = await supabase
    .from('pizarras')
    .insert({
      nombre: input.nombre,
      descripcion: input.descripcion ?? null,
      creado_por: authData.user.id,
    })
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}
