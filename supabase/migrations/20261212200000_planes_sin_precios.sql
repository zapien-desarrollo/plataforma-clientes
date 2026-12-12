-- Aplicada a mano en el SQL Editor de Supabase (el conector MCP rechaza las migraciones que borran algo).
-- Los precios no se guardan en la plataforma: los cambios de plan se hablan con Zapien.
-- En la base queda solo qué incluye cada plan.
alter table public.planes
  drop column precio_ars,
  drop column precio_mensual_ars,
  drop column precio_usd,
  drop column precio_mensual_usd;
