export type RolPizarra = 'admin' | 'staff' | 'jugador'

export type EstadoIC =
  | 'Activo'
  | 'Hospitalizado'
  | 'Secuestrado'
  | 'Fuera de la ciudad'
  | 'Muerto'

export type VisibilidadIC = 'TODOS_IC' | 'NADIE_IC' | 'SELECTIVO_IC'

export type TipoRelacion =
  | 'amistad'
  | 'pareja'
  | 'esposos'
  | 'crush'
  | 'conocido'
  | 'enemistad'

export type TipoElementoLore = 'post_it' | 'screenshot' | 'etiqueta'

export type Pizarra = {
  id: string
  nombre: string
  descripcion: string | null
  creado_por: string
  created_at: string
}

export type MiembroPizarra = {
  pizarra_id: string
  perfil_id: string
  rol: RolPizarra
  created_at: string
}

export type Personaje = {
  id: string
  pizarra_id: string
  propietario_id: string
  nombre_ic: string
  faccion: string
  estado_ic: EstadoIC
  avatar_url: string | null
  fanart_url: string | null
  pos_x: number
  pos_y: number
  eliminado: boolean
  updated_at: string
  created_at: string
}

export type Relacion = {
  id: string
  pizarra_id: string
  creador_id: string
  origen_id: string
  destino_id: string
  tipo: TipoRelacion
  descripcion: string | null
  eliminado: boolean
  updated_at: string
  created_at: string
}

export type LoreEntrada = {
  id: string
  pizarra_id: string
  creador_id: string
  tipo_elemento: TipoElementoLore
  color: string
  titulo: string
  contenido: string
  imagen_url: string | null
  fecha_ic: string | null
  visibilidad: VisibilidadIC
  pos_x: number
  pos_y: number
  eliminado: boolean
  updated_at: string
  created_at: string
}

export type LoreParaPersonaje = {
  id: string
  tipo_elemento: TipoElementoLore
  color: string
  titulo: string
  contenido: string
  imagen_url: string | null
  fecha_ic: string | null
  visibilidad: VisibilidadIC
  pos_x: number
  pos_y: number
  created_at: string
  es_secreto: boolean
}

export type NuevaPizarra = Pick<Pizarra, 'nombre'> &
  Partial<Pick<Pizarra, 'descripcion'>>

export type NuevoPersonaje = Pick<
  Personaje,
  'pizarra_id' | 'nombre_ic' | 'faccion'
> &
  Partial<
    Pick<
      Personaje,
      | 'estado_ic'
      | 'avatar_url'
      | 'fanart_url'
      | 'pos_x'
      | 'pos_y'
    >
  >

export type ActualizarPersonaje = Partial<
  Pick<
    Personaje,
    | 'nombre_ic'
    | 'faccion'
    | 'estado_ic'
    | 'avatar_url'
    | 'fanart_url'
    | 'pos_x'
    | 'pos_y'
  >
>

export type NuevoLore = Pick<
  LoreEntrada,
  'pizarra_id' | 'titulo' | 'contenido' | 'visibilidad'
> &
  Partial<
    Pick<
      LoreEntrada,
      | 'tipo_elemento'
      | 'color'
      | 'imagen_url'
      | 'fecha_ic'
      | 'pos_x'
      | 'pos_y'
    >
  >

export type ActualizarLore = Partial<
  Pick<
    LoreEntrada,
    | 'titulo'
    | 'contenido'
    | 'visibilidad'
    | 'tipo_elemento'
    | 'color'
    | 'imagen_url'
    | 'fecha_ic'
    | 'pos_x'
    | 'pos_y'
  >
>

export type NuevaRelacion = Pick<
  Relacion,
  'pizarra_id' | 'origen_id' | 'destino_id' | 'tipo'
> &
  Partial<Pick<Relacion, 'descripcion'>>
