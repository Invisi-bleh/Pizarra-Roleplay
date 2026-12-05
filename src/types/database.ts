import type {
  LoreEntrada,
  LoreParaPersonaje,
  MiembroPizarra,
  Personaje,
  Pizarra,
  Relacion,
  RolPizarra,
} from './domain'

type Table<Row, Insert, Update> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

type Empty = { [_ in never]: never }

export interface Database {
  public: {
    Tables: {
      whitelist_discord: Table<
        { discord_id: string; nombre_jugador: string },
        { discord_id: string; nombre_jugador: string },
        { discord_id?: string; nombre_jugador?: string }
      >
      perfiles: Table<
        {
          id: string
          discord_id: string
          pin_hash: string | null
          created_at: string
        },
        {
          id: string
          discord_id: string
          pin_hash?: string | null
          created_at?: string
        },
        {
          discord_id?: string
          pin_hash?: string | null
        }
      >
      pizarras: Table<
        Pizarra,
        {
          id?: string
          nombre: string
          descripcion?: string | null
          creado_por: string
          created_at?: string
        },
        {
          nombre?: string
          descripcion?: string | null
        }
      >
      miembros_pizarra: Table<
        MiembroPizarra,
        {
          pizarra_id: string
          perfil_id: string
          rol: RolPizarra
          created_at?: string
        },
        { rol?: RolPizarra }
      >
      personajes: Table<
        Personaje,
        {
          id?: string
          pizarra_id: string
          propietario_id: string
          nombre_ic: string
          faccion: string
          estado_ic?: Personaje['estado_ic']
          avatar_url?: string | null
          fanart_url?: string | null
          pos_x?: number
          pos_y?: number
          eliminado?: boolean
          updated_at?: string
          created_at?: string
        },
        Partial<
          Pick<
            Personaje,
            | 'nombre_ic'
            | 'faccion'
            | 'estado_ic'
            | 'avatar_url'
            | 'fanart_url'
            | 'pos_x'
            | 'pos_y'
            | 'eliminado'
            | 'updated_at'
          >
        >
      >
      relaciones: Table<
        Relacion,
        {
          id?: string
          pizarra_id: string
          creador_id: string
          origen_id: string
          destino_id: string
          tipo: Relacion['tipo']
          descripcion?: string | null
          eliminado?: boolean
          updated_at?: string
          created_at?: string
        },
        Partial<
          Pick<
            Relacion,
            | 'origen_id'
            | 'destino_id'
            | 'tipo'
            | 'descripcion'
            | 'eliminado'
            | 'updated_at'
          >
        >
      >
      lore_entradas: Table<
        LoreEntrada,
        {
          id?: string
          pizarra_id: string
          creador_id: string
          tipo_elemento?: LoreEntrada['tipo_elemento']
          color?: string
          titulo: string
          contenido: string
          imagen_url?: string | null
          fecha_ic?: string | null
          visibilidad: LoreEntrada['visibilidad']
          pos_x?: number
          pos_y?: number
          eliminado?: boolean
          updated_at?: string
          created_at?: string
        },
        Partial<
          Pick<
            LoreEntrada,
            | 'tipo_elemento'
            | 'color'
            | 'titulo'
            | 'contenido'
            | 'imagen_url'
            | 'fecha_ic'
            | 'visibilidad'
            | 'pos_x'
            | 'pos_y'
            | 'eliminado'
            | 'updated_at'
          >
        >
      >
      lore_conocimiento: Table<
        { pizarra_id: string; lore_id: string; personaje_id: string },
        { pizarra_id: string; lore_id: string; personaje_id: string },
        Empty
      >
    }
    Views: Empty
    Functions: {
      verificar_pin: {
        Args: { p_pin: string }
        Returns: boolean
      }
      obtener_lore_para_personaje: {
        Args: {
          p_pizarra_id: string
          p_personaje_id?: string | null
          p_fecha_desde?: string | null
          p_fecha_hasta?: string | null
        }
        Returns: LoreParaPersonaje[]
      }
      es_miembro_pizarra: {
        Args: { p_pizarra_id: string }
        Returns: boolean
      }
      tiene_rol_pizarra: {
        Args: { p_pizarra_id: string; p_roles: RolPizarra[] }
        Returns: boolean
      }
    }
    Enums: Empty
    CompositeTypes: Empty
  }
}
