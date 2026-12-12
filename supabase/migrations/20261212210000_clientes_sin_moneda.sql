-- Aplicada a mano en el SQL Editor de Supabase (el conector MCP rechaza las migraciones que borran algo).
-- La moneda del cliente solo servía para los precios, que ya no se guardan en la plataforma.
alter table public.clientes drop column moneda;
drop type public.moneda;
