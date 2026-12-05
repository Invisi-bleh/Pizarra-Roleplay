DIRECTIVAS DE ESCALABILIDAD Y ARQUITECTURA (CUMPLIMIENTO OBLIGATORIO):

1. Stack y Tipado: Usa React + Vite + TypeScript + Tailwind CSS + @xyflow/react. Define todos los tipos de dominio en `/src/types/`.
2. Desacoplamiento (Capa de Servicios): Ningún componente de UI puede importar directamente el cliente de Supabase. Toda lógica de lectura, escritura, RPC y subida de archivos debe encapsularse en `/src/services/` para permitir migrar a un backend propio en el futuro sin modificar la interfaz.
3. Base de Datos Multi-Pizarra: Implementa soporte multi-tenant desde el inicio mediante una tabla `pizarras` y `miembros_pizarra` (con roles: admin, staff, jugador), agregando `pizarra_id` e índices compuestos `(pizarra_id, eliminado)` en `personajes`, `relaciones` y `lore_entradas`.
4. Consultas Preparadas para Volumen: La función RPC `obtener_lore_para_personaje` debe aceptar `p_pizarra_id` y filtros opcionales de rango de fechas (`p_fecha_desde`, `p_fecha_hasta`) para permitir paginación o carga por arcos narrativos más adelante.
5. Rendimiento del Canvas: Usa `React.memo` en todos los nodos personalizados de React Flow, activa `onlyRenderVisibleElements={true}` y persiste coordenadas únicamente en `onNodeDragStop` (nunca en cada frame de arrastre).
6. Optimización de Imágenes: Comprime y convierte todas las imágenes (skins, fanarts y screenshots) a formato WebP en el cliente (máx. 1280px, calidad 0.8) antes de subirlas a Storage, y usa `loading="lazy"` en las tarjetas.
7. Módulos Opcionales Aislados: Mantén la lógica de streaming (WebRTC/Discord) en un módulo completamente independiente (`/src/features/streaming/`) para poder reemplazar P2P por Discord o LiveKit sin tocar el resto de la app.
