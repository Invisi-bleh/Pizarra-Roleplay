-- Esquema inicial para Wikipedia Pizarra Virtual — Aldea Roleplay.
-- Ejecutar con el rol postgres en un proyecto Supabase nuevo.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.whitelist_discord (
    discord_id TEXT PRIMARY KEY,
    nombre_jugador TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.perfiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    discord_id TEXT UNIQUE NOT NULL,
    pin_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pizarras (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    creado_por UUID NOT NULL REFERENCES public.perfiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.miembros_pizarra (
    pizarra_id UUID NOT NULL REFERENCES public.pizarras(id) ON DELETE CASCADE,
    perfil_id UUID NOT NULL REFERENCES public.perfiles(id) ON DELETE CASCADE,
    rol TEXT NOT NULL CHECK (rol IN ('admin', 'staff', 'jugador')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (pizarra_id, perfil_id)
);

CREATE TABLE IF NOT EXISTS public.personajes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pizarra_id UUID NOT NULL REFERENCES public.pizarras(id),
    propietario_id UUID NOT NULL REFERENCES public.perfiles(id),
    nombre_ic TEXT NOT NULL,
    faccion TEXT NOT NULL,
    estado_ic TEXT NOT NULL DEFAULT 'Activo',
    avatar_url TEXT,
    fanart_url TEXT,
    pos_x DOUBLE PRECISION NOT NULL DEFAULT 0,
    pos_y DOUBLE PRECISION NOT NULL DEFAULT 0,
    eliminado BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (pizarra_id, id)
);

CREATE INDEX IF NOT EXISTS idx_personajes_pizarra_eliminado
    ON public.personajes (pizarra_id, eliminado);

CREATE TABLE IF NOT EXISTS public.relaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pizarra_id UUID NOT NULL REFERENCES public.pizarras(id),
    creador_id UUID NOT NULL REFERENCES public.perfiles(id),
    origen_id UUID NOT NULL,
    destino_id UUID NOT NULL,
    tipo TEXT NOT NULL CHECK (
        tipo IN ('amistad', 'pareja', 'esposos', 'crush', 'conocido', 'enemistad')
    ),
    descripcion TEXT,
    eliminado BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (pizarra_id, origen_id)
        REFERENCES public.personajes (pizarra_id, id),
    FOREIGN KEY (pizarra_id, destino_id)
        REFERENCES public.personajes (pizarra_id, id)
);

CREATE INDEX IF NOT EXISTS idx_relaciones_pizarra_eliminado
    ON public.relaciones (pizarra_id, eliminado);

CREATE TABLE IF NOT EXISTS public.lore_entradas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pizarra_id UUID NOT NULL REFERENCES public.pizarras(id),
    creador_id UUID NOT NULL REFERENCES public.perfiles(id),
    tipo_elemento TEXT NOT NULL DEFAULT 'post_it'
        CHECK (tipo_elemento IN ('post_it', 'screenshot', 'etiqueta')),
    color TEXT NOT NULL DEFAULT 'amarillo',
    titulo TEXT NOT NULL,
    contenido TEXT NOT NULL,
    imagen_url TEXT,
    fecha_ic DATE,
    visibilidad TEXT NOT NULL
        CHECK (visibilidad IN ('TODOS_IC', 'NADIE_IC', 'SELECTIVO_IC')),
    pos_x DOUBLE PRECISION NOT NULL DEFAULT 0,
    pos_y DOUBLE PRECISION NOT NULL DEFAULT 0,
    eliminado BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (pizarra_id, id)
);

CREATE INDEX IF NOT EXISTS idx_lore_entradas_pizarra_eliminado
    ON public.lore_entradas (pizarra_id, eliminado);

CREATE INDEX IF NOT EXISTS idx_lore_entradas_pizarra_fecha
    ON public.lore_entradas (pizarra_id, fecha_ic, created_at);

CREATE TABLE IF NOT EXISTS public.lore_conocimiento (
    pizarra_id UUID NOT NULL,
    lore_id UUID NOT NULL,
    personaje_id UUID NOT NULL,
    PRIMARY KEY (pizarra_id, lore_id, personaje_id),
    FOREIGN KEY (pizarra_id, lore_id)
        REFERENCES public.lore_entradas (pizarra_id, id) ON DELETE CASCADE,
    FOREIGN KEY (pizarra_id, personaje_id)
        REFERENCES public.personajes (pizarra_id, id) ON DELETE CASCADE
);

-- Toda alta de usuario pasa por la validación previa contra la whitelist.
CREATE OR REPLACE FUNCTION public.validar_acceso_whitelist()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_discord_id TEXT;
BEGIN
    v_discord_id := NEW.raw_user_meta_data ->> 'provider_id';

    IF v_discord_id IS NULL OR NOT EXISTS (
        SELECT 1
        FROM public.whitelist_discord AS w
        WHERE w.discord_id = v_discord_id
    ) THEN
        RAISE EXCEPTION 'Acceso denegado: el ID de Discord no pertenece a la whitelist.';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_validar_whitelist ON auth.users;
CREATE TRIGGER trigger_validar_whitelist
    BEFORE INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.validar_acceso_whitelist();

-- Crea el perfil vinculado al usuario de Auth una vez superada la whitelist.
CREATE OR REPLACE FUNCTION public.crear_perfil_auth()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    INSERT INTO public.perfiles (id, discord_id)
    VALUES (NEW.id, NEW.raw_user_meta_data ->> 'provider_id');

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_crear_perfil_auth ON auth.users;
CREATE TRIGGER trigger_crear_perfil_auth
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.crear_perfil_auth();

-- El creador de una pizarra queda registrado como su primer administrador.
CREATE OR REPLACE FUNCTION public.agregar_creador_como_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    INSERT INTO public.miembros_pizarra (pizarra_id, perfil_id, rol)
    VALUES (NEW.id, NEW.creado_por, 'admin');

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_agregar_creador_como_admin ON public.pizarras;
CREATE TRIGGER trigger_agregar_creador_como_admin
    AFTER INSERT ON public.pizarras
    FOR EACH ROW
    EXECUTE FUNCTION public.agregar_creador_como_admin();

-- Consultas SECURITY DEFINER evitan recursión de RLS al consultar miembros_pizarra.
CREATE OR REPLACE FUNCTION public.es_miembro_pizarra(p_pizarra_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.miembros_pizarra AS m
        WHERE m.pizarra_id = p_pizarra_id
          AND m.perfil_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.tiene_rol_pizarra(
    p_pizarra_id UUID,
    p_roles TEXT[]
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.miembros_pizarra AS m
        WHERE m.pizarra_id = p_pizarra_id
          AND m.perfil_id = auth.uid()
          AND m.rol = ANY (p_roles)
    );
$$;

-- Verificación del PIN con hash bcrypt de pgcrypto. Un perfil sin PIN falla cerrado.
CREATE OR REPLACE FUNCTION public.verificar_pin(p_pin TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
    v_hash TEXT;
BEGIN
    IF p_pin IS NULL OR p_pin !~ '^[0-9]{4,6}$' THEN
        RETURN FALSE;
    END IF;

    SELECT p.pin_hash
    INTO v_hash
    FROM public.perfiles AS p
    WHERE p.id = auth.uid();

    RETURN v_hash IS NOT NULL AND crypt(p_pin, v_hash) = v_hash;
END;
$$;

ALTER TABLE public.whitelist_discord ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pizarras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.miembros_pizarra ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lore_entradas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lore_conocimiento ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pizarras_select_miembro ON public.pizarras;
CREATE POLICY pizarras_select_miembro
    ON public.pizarras FOR SELECT TO authenticated
    USING (public.es_miembro_pizarra(id));

DROP POLICY IF EXISTS pizarras_insert_creador ON public.pizarras;
CREATE POLICY pizarras_insert_creador
    ON public.pizarras FOR INSERT TO authenticated
    WITH CHECK (creado_por = auth.uid());

DROP POLICY IF EXISTS pizarras_update_admin ON public.pizarras;
CREATE POLICY pizarras_update_admin
    ON public.pizarras FOR UPDATE TO authenticated
    USING (public.tiene_rol_pizarra(id, ARRAY['admin']::TEXT[]))
    WITH CHECK (public.tiene_rol_pizarra(id, ARRAY['admin']::TEXT[]));

DROP POLICY IF EXISTS miembros_select_miembro ON public.miembros_pizarra;
CREATE POLICY miembros_select_miembro
    ON public.miembros_pizarra FOR SELECT TO authenticated
    USING (public.es_miembro_pizarra(pizarra_id));

DROP POLICY IF EXISTS miembros_insert_admin ON public.miembros_pizarra;
CREATE POLICY miembros_insert_admin
    ON public.miembros_pizarra FOR INSERT TO authenticated
    WITH CHECK (public.tiene_rol_pizarra(pizarra_id, ARRAY['admin']::TEXT[]));

DROP POLICY IF EXISTS miembros_update_admin ON public.miembros_pizarra;
CREATE POLICY miembros_update_admin
    ON public.miembros_pizarra FOR UPDATE TO authenticated
    USING (public.tiene_rol_pizarra(pizarra_id, ARRAY['admin']::TEXT[]))
    WITH CHECK (public.tiene_rol_pizarra(pizarra_id, ARRAY['admin']::TEXT[]));

DROP POLICY IF EXISTS miembros_delete_admin ON public.miembros_pizarra;
CREATE POLICY miembros_delete_admin
    ON public.miembros_pizarra FOR DELETE TO authenticated
    USING (public.tiene_rol_pizarra(pizarra_id, ARRAY['admin']::TEXT[]));

DROP POLICY IF EXISTS personajes_select_miembro_activo ON public.personajes;
CREATE POLICY personajes_select_miembro_activo
    ON public.personajes FOR SELECT TO authenticated
    USING (
        eliminado = FALSE
        AND public.es_miembro_pizarra(pizarra_id)
    );

DROP POLICY IF EXISTS personajes_insert_propietario ON public.personajes;
CREATE POLICY personajes_insert_propietario
    ON public.personajes FOR INSERT TO authenticated
    WITH CHECK (
        propietario_id = auth.uid()
        AND eliminado = FALSE
        AND public.es_miembro_pizarra(pizarra_id)
    );

DROP POLICY IF EXISTS personajes_update_propietario ON public.personajes;
CREATE POLICY personajes_update_propietario
    ON public.personajes FOR UPDATE TO authenticated
    USING (
        eliminado = FALSE
        AND propietario_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    )
    WITH CHECK (
        propietario_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    );

DROP POLICY IF EXISTS relaciones_select_miembro_activa ON public.relaciones;
CREATE POLICY relaciones_select_miembro_activa
    ON public.relaciones FOR SELECT TO authenticated
    USING (
        eliminado = FALSE
        AND public.es_miembro_pizarra(pizarra_id)
    );

DROP POLICY IF EXISTS relaciones_insert_creador ON public.relaciones;
CREATE POLICY relaciones_insert_creador
    ON public.relaciones FOR INSERT TO authenticated
    WITH CHECK (
        creador_id = auth.uid()
        AND eliminado = FALSE
        AND public.es_miembro_pizarra(pizarra_id)
        AND EXISTS (
            SELECT 1
            FROM public.personajes AS p
            WHERE p.id = origen_id
              AND p.pizarra_id = relaciones.pizarra_id
              AND p.eliminado = FALSE
        )
        AND EXISTS (
            SELECT 1
            FROM public.personajes AS p
            WHERE p.id = destino_id
              AND p.pizarra_id = relaciones.pizarra_id
              AND p.eliminado = FALSE
        )
    );

DROP POLICY IF EXISTS relaciones_update_creador ON public.relaciones;
CREATE POLICY relaciones_update_creador
    ON public.relaciones FOR UPDATE TO authenticated
    USING (
        eliminado = FALSE
        AND creador_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    )
    WITH CHECK (
        creador_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    );

-- El acceso de lectura general al lore pasa por la RPC, que ofusca secretos.
DROP POLICY IF EXISTS lore_select_miembro_activo ON public.lore_entradas;
DROP POLICY IF EXISTS lore_select_creador_activo ON public.lore_entradas;
CREATE POLICY lore_select_creador_activo
    ON public.lore_entradas FOR SELECT TO authenticated
    USING (
        eliminado = FALSE
        AND creador_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    );

DROP POLICY IF EXISTS lore_insert_creador ON public.lore_entradas;
CREATE POLICY lore_insert_creador
    ON public.lore_entradas FOR INSERT TO authenticated
    WITH CHECK (
        creador_id = auth.uid()
        AND eliminado = FALSE
        AND public.es_miembro_pizarra(pizarra_id)
    );

DROP POLICY IF EXISTS lore_update_creador ON public.lore_entradas;
CREATE POLICY lore_update_creador
    ON public.lore_entradas FOR UPDATE TO authenticated
    USING (
        eliminado = FALSE
        AND creador_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    )
    WITH CHECK (
        creador_id = auth.uid()
        AND public.es_miembro_pizarra(pizarra_id)
    );

-- Solo el creador de la entrada gestiona su matriz de conocimiento.
DROP POLICY IF EXISTS lore_conocimiento_select_creador ON public.lore_conocimiento;
CREATE POLICY lore_conocimiento_select_creador
    ON public.lore_conocimiento FOR SELECT TO authenticated
    USING (
        public.es_miembro_pizarra(pizarra_id)
        AND EXISTS (
            SELECT 1
            FROM public.lore_entradas AS l
            WHERE l.id = lore_id
              AND l.pizarra_id = lore_conocimiento.pizarra_id
              AND l.creador_id = auth.uid()
              AND l.eliminado = FALSE
        )
    );

DROP POLICY IF EXISTS lore_conocimiento_insert_creador ON public.lore_conocimiento;
CREATE POLICY lore_conocimiento_insert_creador
    ON public.lore_conocimiento FOR INSERT TO authenticated
    WITH CHECK (
        public.es_miembro_pizarra(pizarra_id)
        AND EXISTS (
            SELECT 1
            FROM public.lore_entradas AS l
            WHERE l.id = lore_id
              AND l.pizarra_id = lore_conocimiento.pizarra_id
              AND l.creador_id = auth.uid()
              AND l.eliminado = FALSE
        )
        AND EXISTS (
            SELECT 1
            FROM public.personajes AS p
            WHERE p.id = personaje_id
              AND p.pizarra_id = lore_conocimiento.pizarra_id
              AND p.eliminado = FALSE
        )
    );

DROP POLICY IF EXISTS lore_conocimiento_delete_creador ON public.lore_conocimiento;
CREATE POLICY lore_conocimiento_delete_creador
    ON public.lore_conocimiento FOR DELETE TO authenticated
    USING (
        public.es_miembro_pizarra(pizarra_id)
        AND EXISTS (
            SELECT 1
            FROM public.lore_entradas AS l
            WHERE l.id = lore_id
              AND l.pizarra_id = lore_conocimiento.pizarra_id
              AND l.creador_id = auth.uid()
        )
    );

CREATE OR REPLACE FUNCTION public.obtener_lore_para_personaje(
    p_pizarra_id UUID,
    p_personaje_id UUID DEFAULT NULL,
    p_fecha_desde DATE DEFAULT NULL,
    p_fecha_hasta DATE DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    tipo_elemento TEXT,
    color TEXT,
    titulo TEXT,
    contenido TEXT,
    imagen_url TEXT,
    fecha_ic DATE,
    visibilidad TEXT,
    pos_x DOUBLE PRECISION,
    pos_y DOUBLE PRECISION,
    created_at TIMESTAMPTZ,
    es_secreto BOOLEAN
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
BEGIN
    IF NOT public.es_miembro_pizarra(p_pizarra_id) THEN
        RAISE EXCEPTION 'Acceso denegado a la pizarra.'
            USING ERRCODE = '42501';
    END IF;

    IF p_personaje_id IS NOT NULL AND NOT EXISTS (
        SELECT 1
        FROM public.personajes AS p
        WHERE p.id = p_personaje_id
          AND p.pizarra_id = p_pizarra_id
          AND p.propietario_id = auth.uid()
          AND p.eliminado = FALSE
    ) THEN
        RAISE EXCEPTION 'El personaje no pertenece al usuario y a la pizarra.'
            USING ERRCODE = '42501';
    END IF;

    RETURN QUERY
    SELECT
        l.id,
        l.tipo_elemento,
        l.color,
        CASE
            WHEN l.visibilidad = 'TODOS_IC' THEN l.titulo
            WHEN l.visibilidad = 'NADIE_IC' AND l.creador_id = auth.uid()
                THEN l.titulo
            WHEN l.visibilidad = 'SELECTIVO_IC'
                 AND p_personaje_id IS NOT NULL
                 AND EXISTS (
                     SELECT 1
                     FROM public.lore_conocimiento AS lc
                     WHERE lc.pizarra_id = l.pizarra_id
                       AND lc.lore_id = l.id
                       AND lc.personaje_id = p_personaje_id
                 )
                THEN l.titulo
            ELSE '🔒 SECRETO IC'
        END AS titulo,
        CASE
            WHEN l.visibilidad = 'TODOS_IC' THEN l.contenido
            WHEN l.visibilidad = 'NADIE_IC' AND l.creador_id = auth.uid()
                THEN l.contenido
            WHEN l.visibilidad = 'SELECTIVO_IC'
                 AND p_personaje_id IS NOT NULL
                 AND EXISTS (
                     SELECT 1
                     FROM public.lore_conocimiento AS lc
                     WHERE lc.pizarra_id = l.pizarra_id
                       AND lc.lore_id = l.id
                       AND lc.personaje_id = p_personaje_id
                 )
                THEN l.contenido
            ELSE '[INFORMACIÓN DESCONOCIDA POR ESTE PERSONAJE]'
        END AS contenido,
        CASE
            WHEN l.visibilidad = 'TODOS_IC' THEN l.imagen_url
            WHEN l.visibilidad = 'NADIE_IC' AND l.creador_id = auth.uid()
                THEN l.imagen_url
            WHEN l.visibilidad = 'SELECTIVO_IC'
                 AND p_personaje_id IS NOT NULL
                 AND EXISTS (
                     SELECT 1
                     FROM public.lore_conocimiento AS lc
                     WHERE lc.pizarra_id = l.pizarra_id
                       AND lc.lore_id = l.id
                       AND lc.personaje_id = p_personaje_id
                 )
                THEN l.imagen_url
            ELSE NULL
        END AS imagen_url,
        l.fecha_ic,
        l.visibilidad,
        l.pos_x,
        l.pos_y,
        l.created_at,
        CASE
            WHEN l.visibilidad = 'TODOS_IC' THEN FALSE
            WHEN l.visibilidad = 'NADIE_IC' AND l.creador_id = auth.uid()
                THEN FALSE
            WHEN l.visibilidad = 'SELECTIVO_IC'
                 AND p_personaje_id IS NOT NULL
                 AND EXISTS (
                     SELECT 1
                     FROM public.lore_conocimiento AS lc
                     WHERE lc.pizarra_id = l.pizarra_id
                       AND lc.lore_id = l.id
                       AND lc.personaje_id = p_personaje_id
                 )
                THEN FALSE
            ELSE TRUE
        END AS es_secreto
    FROM public.lore_entradas AS l
    WHERE l.pizarra_id = p_pizarra_id
      AND l.eliminado = FALSE
      AND (p_fecha_desde IS NULL OR l.fecha_ic >= p_fecha_desde)
      AND (p_fecha_hasta IS NULL OR l.fecha_ic <= p_fecha_hasta)
    ORDER BY l.fecha_ic ASC NULLS LAST, l.created_at ASC;
END;
$$;

-- Los clientes no pueden consultar secretos de configuración ni hashes de PIN.
REVOKE ALL ON TABLE public.whitelist_discord, public.perfiles FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.pizarras TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.miembros_pizarra TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.personajes TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.relaciones TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.lore_entradas TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.lore_conocimiento TO authenticated;

REVOKE ALL ON FUNCTION public.validar_acceso_whitelist() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.crear_perfil_auth() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.agregar_creador_como_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.es_miembro_pizarra(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.tiene_rol_pizarra(UUID, TEXT[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verificar_pin(TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.obtener_lore_para_personaje(UUID, UUID, DATE, DATE)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.es_miembro_pizarra(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.tiene_rol_pizarra(UUID, TEXT[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verificar_pin(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obtener_lore_para_personaje(UUID, UUID, DATE, DATE)
    TO authenticated;
