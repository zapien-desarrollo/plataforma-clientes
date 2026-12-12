-- Adjuntos del chat (archivos chicos; las fotos de productos van a Drive) y chat en tiempo real.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'adjuntos',
  'adjuntos',
  false,
  10485760, -- 10 MB por archivo
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic',
    'application/pdf',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
);

-- Ruta de cada archivo: <cliente_id>/<nombre>. El cliente solo toca su carpeta.
create policy "adjuntos: leer" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'adjuntos'
    and (
      (select private.es_staff())
      or (storage.foldername(name))[1] = (select private.mi_cliente_id())::text
    )
  );

create policy "adjuntos: subir" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'adjuntos'
    and (
      (select private.es_staff())
      or (storage.foldername(name))[1] = (select private.mi_cliente_id())::text
    )
  );

create policy "adjuntos: staff borra" on storage.objects
  for delete to authenticated
  using (bucket_id = 'adjuntos' and (select private.es_staff()));

-- Realtime respeta RLS: cada cliente recibe solo los mensajes de su chat.
alter publication supabase_realtime add table public.mensajes;
