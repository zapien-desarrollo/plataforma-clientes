-- Prueba de las reglas de acceso (RLS y funciones).
--
-- Crea usuarios y clientes de prueba, entra como cada uno y verifica qué ve y qué puede hacer.
-- Todo corre en un solo bloque que siempre termina con un error a propósito, así la base
-- vuelve a como estaba:
--   "PRUEBAS OK: n verificaciones"  → todo bien.
--   "PRUEBAS FALLIDAS: ..."          → lista de lo que falló.
--
-- Correr con el SQL editor de Supabase o con execute_sql. No deja datos.

do $$
declare
  fallos text[] := '{}';
  v int := 0;  -- cantidad de verificaciones
  n int;
  n2 int;
  ok boolean;
  acc record;
  hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;

  u_admin uuid := gen_random_uuid();
  u1 uuid := gen_random_uuid();  -- Tienda, sin mantenimiento, armándose, Tiendanube
  u2 uuid := gen_random_uuid();  -- Tienda + Clientes al día, publicada, Shopify
  u3 uuid := gen_random_uuid();  -- Tienda sin mantenimiento, publicada hace 31 días (vencido)
  u4 uuid := gen_random_uuid();  -- Tienda sin mantenimiento, publicada hace 29 días (vence mañana)
  u5 uuid := gen_random_uuid();  -- + IA con la mensualidad cortada, armándose, WooCommerce

  c1 uuid; c2 uuid; c3 uuid; c4 uuid; c5 uuid;
  t_tn uuid; q_ia uuid; q_nueva uuid; q_redis uuid;
  p_form1 uuid; p_fotos1 uuid; p_c2 uuid;
  m1 uuid; m2 uuid;
  nov_todos uuid; nov_ia uuid;
begin
  -- ------------------------------------------------------------------------
  -- Datos de prueba (como postgres)
  -- ------------------------------------------------------------------------
  insert into public.clientes (nombre, email, nombre_tienda, plataforma, plan_id, mantenimiento_activo, etapa, fecha_entrega)
  values
    ('Uno', 'uno@prueba.test', 'Tienda Uno', 'tiendanube', 'tienda', false, 'diseno', null),
    ('Dos', 'dos@prueba.test', 'Tienda Dos', 'shopify', 'tienda_clientes', true, 'publicada', hoy - 100),
    ('Tres', 'tres@prueba.test', 'Tienda Tres', 'tiendanube', 'tienda', false, 'publicada', hoy - 31),
    ('Cuatro', 'cuatro@prueba.test', 'Tienda Cuatro', 'tiendanube', 'tienda', false, 'publicada', hoy - 29),
    ('Cinco', 'cinco@prueba.test', 'Tienda Cinco', 'woocommerce', 'tienda_clientes_ia', false, 'revision', null);

  -- Al crear los usuarios, el trigger les arma el perfil y los vincula con su ficha por mail.
  insert into auth.users (id, email, aud, role, instance_id, raw_user_meta_data)
  values
    (u_admin, 'admin@prueba.test', 'authenticated', 'authenticated', '00000000-0000-0000-0000-000000000000', '{"nombre":"Admin"}'),
    (u1, 'UNO@prueba.test', 'authenticated', 'authenticated', '00000000-0000-0000-0000-000000000000', '{}'),
    (u2, 'dos@prueba.test', 'authenticated', 'authenticated', '00000000-0000-0000-0000-000000000000', '{}'),
    (u3, 'tres@prueba.test', 'authenticated', 'authenticated', '00000000-0000-0000-0000-000000000000', '{}'),
    (u4, 'cuatro@prueba.test', 'authenticated', 'authenticated', '00000000-0000-0000-0000-000000000000', '{}'),
    (u5, 'cinco@prueba.test', 'authenticated', 'authenticated', '00000000-0000-0000-0000-000000000000', '{"rol":"admin"}');
  update public.perfiles set rol = 'admin' where id = u_admin;

  select id into c1 from public.clientes where email = 'uno@prueba.test';
  select id into c2 from public.clientes where email = 'dos@prueba.test';
  select id into c3 from public.clientes where email = 'tres@prueba.test';
  select id into c4 from public.clientes where email = 'cuatro@prueba.test';
  select id into c5 from public.clientes where email = 'cinco@prueba.test';

  v := v + 1;
  select count(*) into n from public.clientes where id in (c1, c2, c3, c4, c5) and usuario_id is not null;
  if n <> 5 then fallos := fallos || format('vínculo por mail: %s de 5', n); end if;

  v := v + 1;
  if (select rol from public.perfiles where id = u5) <> 'cliente' then
    fallos := fallos || 'el rol salió de los metadatos del usuario';
  end if;

  v := v + 1;
  if (select fecha_entrega from public.clientes where id = c1) is not null then
    fallos := fallos || 'fecha de entrega en un cliente no publicado';
  end if;

  insert into public.tutoriales (titulo, youtube_id, plan_minimo, plataformas, publicado) values
    ('T todos', 'AAAAAAAAAAA', 'tienda', null, true),
    ('T solo Tiendanube', 'BBBBBBBBBBB', 'tienda', '{tiendanube}', true),
    ('T Clientes', 'CCCCCCCCCCC', 'tienda_clientes', null, true),
    ('T IA', 'DDDDDDDDDDD', 'tienda_clientes_ia', null, true),
    ('T borrador', 'EEEEEEEEEEE', 'tienda', null, false);
  select id into t_tn from public.tutoriales where youtube_id = 'BBBBBBBBBBB';

  insert into public.preguntas (clave, texto, plan_minimo) values ('prueba_ia', 'Solo IA', 'tienda_clientes_ia')
  returning id into q_ia;

  insert into public.pendientes (cliente_id, tipo, titulo) values (c1, 'formulario', 'Completá tus datos')
  returning id into p_form1;
  insert into public.pendientes (cliente_id, tipo, titulo, tutorial_id) values (c1, 'fotos_drive', 'Subí tus fotos', t_tn)
  returning id into p_fotos1;
  insert into public.pendientes (cliente_id, tipo, titulo) values (c2, 'otro', 'Pendiente de Dos')
  returning id into p_c2;

  insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c2, u_admin, true, 'Hola Dos');
  insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c3, u_admin, true, 'Hola Tres');

  -- now() no cambia durante la prueba: las cuentas se crearon en este mismo momento.
  insert into public.novedades (titulo, planes, plataformas, publicada_at) values
    ('N todos', null, null, now()),
    ('N solo Shopify', null, '{shopify}', now()),
    ('N IA', '{tienda_clientes_ia}', null, now()),
    ('N Clientes', '{tienda_clientes}', null, now()),
    ('N Clientes o IA', '{tienda_clientes,tienda_clientes_ia}', null, now()),
    ('N borrador', null, null, null),
    ('N anterior a la cuenta', null, null, now() - interval '1 day'),
    ('N a futuro', null, null, now() + interval '1 day');
  insert into public.novedades (titulo, cliente_id, publicada_at) values ('N solo c4', c4, now());
  insert into public.correos (cliente_id, etapa, asunto, enviar_at) values (c1, 'diseno', 'Correo de c1', now());
  select id into nov_todos from public.novedades where titulo = 'N todos';
  select id into nov_ia from public.novedades where titulo = 'N IA';

  -- ------------------------------------------------------------------------
  -- Sin sesión (anon)
  -- ------------------------------------------------------------------------
  execute 'set local role anon';
  v := v + 1;
  ok := false;
  begin
    perform 1 from public.clientes;
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'anon puede leer clientes'; end if;

  v := v + 1;
  ok := false;
  begin
    perform 1 from public.planes;
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'anon puede leer planes'; end if;
  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Cliente 1: Tienda, armándose, Tiendanube
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  v := v + 1;
  select count(*) into n from public.clientes;
  if n <> 1 then fallos := fallos || format('c1 ve %s clientes (esperado 1)', n); end if;

  v := v + 1;
  select count(*) into n from public.tutoriales;
  if n <> 2 then fallos := fallos || format('c1 ve %s tutoriales en la tabla (esperado 2)', n); end if;

  v := v + 1;
  select count(*), count(*) filter (where bloqueado and youtube_id is null) into n, n2
  from public.mis_tutoriales();
  if n <> 4 then fallos := fallos || format('c1 mis_tutoriales: %s (esperado 4: 2 abiertos + 2 con candado)', n); end if;
  if n2 <> 2 then fallos := fallos || format('c1: %s con candado sin video (esperado 2)', n2); end if;

  v := v + 1;
  select count(*) into n from public.mis_tutoriales() where titulo = 'T borrador';
  if n <> 0 then fallos := fallos || 'c1 ve un tutorial sin publicar'; end if;

  v := v + 1;
  select count(*) into n from public.preguntas;
  if n <> 6 then fallos := fallos || format('c1 ve %s preguntas (esperado 6, sin la de IA)', n); end if;

  v := v + 1;
  select count(*) into n from public.pendientes;
  if n <> 2 then fallos := fallos || format('c1 ve %s pendientes (esperado 2)', n); end if;

  v := v + 1;
  select count(*) into n from public.mensajes;
  if n <> 0 then fallos := fallos || 'c1 ve mensajes de otro cliente'; end if;

  v := v + 1;
  select * into acc from public.mi_acceso();
  if not acc.tiene_acceso or acc.vence_el is not null or acc.plan_efectivo <> 'tienda' then
    fallos := fallos || 'c1 mi_acceso incorrecto';
  end if;

  v := v + 1;
  update public.clientes set plan_id = 'tienda_clientes_ia', mantenimiento_activo = true where id = c1;
  get diagnostics n = row_count;
  if n <> 0 then fallos := fallos || 'c1 pudo cambiarse el plan'; end if;

  v := v + 1;
  update public.perfiles set rol = 'admin' where id = u1;
  get diagnostics n = row_count;
  if n <> 0 then fallos := fallos || 'c1 pudo hacerse admin'; end if;

  v := v + 1;
  update public.pendientes set estado = 'completado' where id = p_form1;
  get diagnostics n = row_count;
  if n <> 0 then fallos := fallos || 'c1 editó un pendiente directo en la tabla'; end if;

  v := v + 1;
  ok := false;
  begin
    perform public.completar_pendiente(p_form1);
  exception when check_violation then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 completó el formulario sin responder'; end if;

  v := v + 1;
  begin
    insert into public.respuestas (cliente_id, pregunta_id, valor)
    select c1, id, 'dato' from public.preguntas;
    perform public.completar_pendiente(p_form1);
    perform public.completar_pendiente(p_fotos1);
  exception when others then fallos := fallos || ('c1 no pudo responder y completar: ' || sqlerrm);
  end;
  select count(*) into n from public.pendientes where estado = 'completado';
  if n <> 2 then fallos := fallos || format('c1 completó %s pendientes (esperado 2)', n); end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.respuestas (cliente_id, pregunta_id, valor) values (c1, q_ia, 'x');
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 respondió una pregunta de otro plan'; end if;

  v := v + 1;
  ok := false;
  begin
    perform public.completar_pendiente(p_c2);
  exception when no_data_found then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 completó un pendiente de otro cliente'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c2, u1, false, 'intruso');
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 escribió en el chat de otro cliente'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c1, u1, true, 'soy Zapien');
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 se hizo pasar por Zapien'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c1, u2, false, 'firmo como Dos');
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 firmó un mensaje como otro usuario'; end if;

  v := v + 1;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c1, u1, false, 'Hola')
    returning id into m1;
  exception when others then fallos := fallos || ('c1 no pudo escribir en su chat: ' || sqlerrm);
  end;

  v := v + 1;
  ok := false;
  begin
    insert into public.pedidos_cambio (cliente_id, mensaje_id) values (c1, m1);
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 pidió un cambio sin mantenimiento'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, adjuntos) values (c1, u1, false, array[c2::text || '/x.pdf']);
  exception when check_violation then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 adjuntó un archivo de la carpeta de otro'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into storage.objects (bucket_id, name, owner_id) values ('adjuntos', c2::text || '/x.pdf', u1::text);
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 subió un archivo a la carpeta de otro'; end if;

  v := v + 1;
  begin
    insert into storage.objects (bucket_id, name, owner_id) values ('adjuntos', c1::text || '/foto.jpg', u1::text);
  exception when others then fallos := fallos || ('c1 no pudo subir a su carpeta: ' || sqlerrm);
  end;

  v := v + 1;
  ok := false;
  begin
    perform public.marcar_mensajes_leidos(c2);
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 marcó leídos los mensajes de otro'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.tutoriales (titulo, youtube_id, publicado) values ('Intruso', 'ZZZZZZZZZZZ', true);
  exception when insufficient_privilege then ok := true;
  end;
  update public.planes set resumen = 'cambiado' where id = 'tienda';
  get diagnostics n = row_count;
  update public.preguntas set texto = 'cambiado';
  get diagnostics n2 = row_count;
  if not ok or n <> 0 or n2 <> 0 then
    fallos := fallos || format('c1 escribió en tablas del staff (tutorial=%s, planes=%s, preguntas=%s)', not ok, n, n2);
  end if;

  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Cliente 2: Tienda + Clientes al día, publicada hace 100 días, Shopify
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  v := v + 1;
  select * into acc from public.mi_acceso();
  if not acc.tiene_acceso or acc.vence_el is not null then
    fallos := fallos || 'c2 con mantenimiento perdió el acceso';
  end if;

  v := v + 1;
  select count(*) into n from public.tutoriales;
  if n <> 2 then fallos := fallos || format('c2 ve %s tutoriales (esperado 2: todos + Clientes)', n); end if;

  v := v + 1;
  select count(*) into n from public.mis_tutoriales() where bloqueado;
  if n <> 1 then fallos := fallos || format('c2 tiene %s con candado (esperado 1: IA)', n); end if;

  v := v + 1;
  select count(*) into n from storage.objects where bucket_id = 'adjuntos';
  if n <> 0 then fallos := fallos || 'c2 ve archivos de otro cliente'; end if;

  v := v + 1;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c2, u2, false, 'Cambiar el banner')
    returning id into m2;
    insert into public.pedidos_cambio (cliente_id, mensaje_id) values (c2, m2);
  exception when others then fallos := fallos || ('c2 no pudo pedir un cambio: ' || sqlerrm);
  end;

  v := v + 1;
  ok := false;
  begin
    insert into public.pedidos_cambio (cliente_id, mensaje_id, estado)
    select c2, id, 'listo' from public.mensajes where de_zapien limit 1;
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c2 creó un pedido ya "listo" o sobre un mensaje ajeno'; end if;

  v := v + 1;
  update public.pedidos_cambio set estado = 'listo' where cliente_id = c2;
  get diagnostics n = row_count;
  if n <> 0 then fallos := fallos || 'c2 cambió el estado de su pedido'; end if;

  v := v + 1;
  perform public.marcar_mensajes_leidos(c2);
  select count(*) into n from public.mensajes where de_zapien and leido_at is not null;
  if n <> 1 then fallos := fallos || 'c2 no pudo marcar leído el mensaje de Zapien'; end if;

  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Cliente 3: Tienda sin mantenimiento, publicada hace 31 días → vencido
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  v := v + 1;
  select * into acc from public.mi_acceso();
  if acc.tiene_acceso or acc.vence_el <> hoy - 1 then
    fallos := fallos || format('c3 vencido: tiene_acceso=%s vence_el=%s', acc.tiene_acceso, acc.vence_el);
  end if;

  v := v + 1;
  select count(*) into n from public.clientes;
  if n <> 1 then fallos := fallos || 'c3 vencido no ve su ficha (la necesita para la pantalla de vencimiento)'; end if;

  v := v + 1;
  select (select count(*) from public.tutoriales) + (select count(*) from public.mis_tutoriales())
       + (select count(*) from public.preguntas) + (select count(*) from public.mensajes)
       + (select count(*) from public.pendientes)
  into n;
  if n <> 0 then fallos := fallos || format('c3 vencido todavía ve %s cosas', n); end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c3, u3, false, 'hola?');
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c3 vencido pudo escribir en el chat'; end if;

  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Cliente 4: publicada hace 29 días → entra, vence mañana
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u4, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  v := v + 1;
  select * into acc from public.mi_acceso();
  if not acc.tiene_acceso or acc.vence_el <> hoy + 1 then
    fallos := fallos || format('c4: tiene_acceso=%s vence_el=%s (esperado true, mañana)', acc.tiene_acceso, acc.vence_el);
  end if;

  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Cliente 5: + IA con la mensualidad cortada → cuenta como Tienda
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u5, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  v := v + 1;
  select * into acc from public.mi_acceso();
  if not acc.tiene_acceso or acc.plan_efectivo <> 'tienda' or acc.plan_id <> 'tienda_clientes_ia' then
    fallos := fallos || format('c5: plan_efectivo=%s (esperado tienda)', acc.plan_efectivo);
  end if;

  v := v + 1;
  select count(*) into n from public.tutoriales;
  if n <> 1 then fallos := fallos || format('c5 ve %s tutoriales (esperado 1: solo "todos")', n); end if;

  v := v + 1;
  select count(*) into n from public.preguntas where clave = 'prueba_ia';
  if n <> 0 then fallos := fallos || 'c5 sin mensualidad ve la pregunta de IA'; end if;

  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Admin
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u_admin, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  v := v + 1;
  select count(*) into n from public.clientes where id in (c1, c2, c3, c4, c5);
  if n <> 5 then fallos := fallos || format('admin ve %s de 5 clientes', n); end if;

  v := v + 1;
  select count(*) into n from public.tutoriales where titulo like 'T %';
  if n <> 5 then fallos := fallos || format('admin ve %s de 5 tutoriales', n); end if;

  v := v + 1;
  update public.clientes set etapa = 'publicada' where id = c1;
  if (select fecha_entrega from public.clientes where id = c1) <> hoy then
    fallos := fallos || 'al publicar no se guardó la fecha de entrega';
  end if;

  v := v + 1;
  update public.pedidos_cambio set estado = 'en_curso' where cliente_id = c2;
  get diagnostics n = row_count;
  if n <> 1 then fallos := fallos || 'admin no pudo cambiar el estado del pedido'; end if;

  v := v + 1;
  begin
    insert into public.mensajes (cliente_id, autor_id, de_zapien, texto) values (c1, u_admin, true, 'Hola Uno');
    perform public.marcar_mensajes_leidos(c1);
  exception when others then fallos := fallos || ('admin no pudo responder o marcar leídos: ' || sqlerrm);
  end;
  select count(*) into n from public.mensajes where cliente_id = c1 and not de_zapien and leido_at is null;
  if n <> 0 then fallos := fallos || 'admin: quedaron mensajes del cliente sin leer'; end if;

  v := v + 1;
  select count(*) into n from storage.objects where bucket_id = 'adjuntos' and name like c1::text || '/%';
  if n <> 1 then fallos := fallos || 'admin no ve los adjuntos del cliente'; end if;

  v := v + 1;
  begin
    insert into public.tutoriales (titulo, youtube_id) values ('T nuevo', 'FFFFFFFFFFF');
    update public.tutoriales set orden = 5 where titulo = 'T nuevo';
    get diagnostics n = row_count;
    if n <> 1 then fallos := fallos || 'admin no pudo editar un tutorial'; end if;

    insert into public.preguntas (clave, texto) values ('prueba_admin', 'Pregunta del admin');
    update public.planes set resumen = resumen where id = 'tienda';
    get diagnostics n = row_count;
    if n <> 1 then fallos := fallos || 'admin no pudo editar un plan'; end if;

    insert into public.pendientes (cliente_id, tipo, titulo) values (c4, 'otro', 'Pendiente nuevo');
  exception when others then fallos := fallos || ('admin no pudo escribir en tablas del staff: ' || sqlerrm);
  end;

  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Tipo de trabajo: tienda nueva o rediseño (c1 es tienda nueva)
  -- ------------------------------------------------------------------------
  insert into public.preguntas (clave, texto, plan_minimo, tipos_trabajo, obligatoria)
  values ('prueba_nueva', 'Solo tiendas nuevas', 'tienda', '{tienda_nueva}', true)
  returning id into q_nueva;
  insert into public.preguntas (clave, texto, plan_minimo, tipos_trabajo, obligatoria)
  values ('prueba_rediseno', 'Solo rediseños', 'tienda', '{rediseno}', true)
  returning id into q_redis;

  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) filter (where clave = 'prueba_nueva'), count(*) filter (where clave = 'prueba_rediseno')
  into n, n2 from public.preguntas;
  if n <> 1 or n2 <> 0 then
    fallos := fallos || format('c1 (tienda nueva) ve nueva=%s rediseño=%s (esperado 1 y 0)', n, n2);
  end if;
  execute 'reset role';

  update public.clientes set tipo_trabajo = 'rediseno' where id = c1;

  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) filter (where clave = 'prueba_nueva'), count(*) filter (where clave = 'prueba_rediseno')
  into n, n2 from public.preguntas;
  if n <> 0 or n2 <> 1 then
    fallos := fallos || format('c1 (rediseño) ve nueva=%s rediseño=%s (esperado 0 y 1)', n, n2);
  end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.respuestas (cliente_id, pregunta_id, valor) values (c1, q_nueva, 'x');
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 (rediseño) respondió una pregunta solo de tiendas nuevas'; end if;
  execute 'reset role';

  -- ------------------------------------------------------------------------
  -- Datos que faltan: el formulario se abre solo al cambiar el plan
  -- ------------------------------------------------------------------------
  -- c2 (Tienda + Clientes) no tiene formulario. Al pasar a + IA, la pregunta de IA
  -- (obligatoria) le falta: se le crea el pendiente.
  update public.preguntas set obligatoria = true where id = q_ia;
  update public.clientes set plan_id = 'tienda_clientes_ia' where id = c2;
  v := v + 1;
  select count(*) into n from public.pendientes
  where cliente_id = c2 and tipo = 'formulario' and estado = 'pendiente'
    and titulo = 'Completá los datos de tu nuevo plan';
  if n <> 1 then fallos := fallos || format('c2 subió de plan y tiene %s formularios nuevos (esperado 1)', n); end if;

  -- c1 ya había completado el formulario: se reabre el mismo, sin duplicarlo.
  update public.pendientes set estado = 'completado', completado_at = now() where id = p_form1;
  update public.clientes set mantenimiento_activo = true where id = c1;
  v := v + 1;
  select count(*), count(*) filter (where estado = 'pendiente' and id = p_form1) into n, n2
  from public.pendientes where cliente_id = c1 and tipo = 'formulario';
  if n <> 1 or n2 <> 1 then
    fallos := fallos || format('c1: %s formularios, reabierto=%s (esperado 1 y 1)', n, n2);
  end if;

  -- Sin cambios de plan, mantenimiento, plataforma ni tipo, no se toca nada.
  update public.pendientes set estado = 'completado', completado_at = now() where id = p_form1;
  update public.clientes set rubro = 'Otro rubro' where id = c1;
  v := v + 1;
  if (select estado from public.pendientes where id = p_form1) <> 'completado' then
    fallos := fallos || 'c1: se reabrió el formulario por un cambio que no afecta las preguntas';
  end if;

  -- ------------------------------------------------------------------------
  -- Novedades
  -- ------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*), count(*) filter (where titulo = 'N todos') into n, n2 from public.novedades;
  if n <> 1 or n2 <> 1 then fallos := fallos || format('c1 ve %s novedades (esperado 1: "todos")', n); end if;

  v := v + 1;
  begin
    insert into public.novedades_vistas (novedad_id, usuario_id) values (nov_todos, u1);
    update public.novedades_vistas set vista_at = now() where novedad_id = nov_todos;
    get diagnostics n = row_count;
    if n <> 1 then fallos := fallos || 'c1 no pudo volver a marcar una novedad'; end if;
  exception when others then fallos := fallos || ('c1 no pudo marcar una novedad como leída: ' || sqlerrm);
  end;

  v := v + 1;
  ok := false;
  begin
    insert into public.novedades_vistas (novedad_id, usuario_id) values (nov_ia, u1);
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 marcó una novedad de otro plan'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.novedades_vistas (novedad_id, usuario_id) values (nov_todos, u2);
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 marcó una novedad como otro usuario'; end if;

  v := v + 1;
  ok := false;
  begin
    insert into public.novedades (titulo, publicada_at) values ('Intrusa', now());
  exception when insufficient_privilege then ok := true;
  end;
  update public.novedades set titulo = 'cambiada';
  get diagnostics n = row_count;
  if not ok or n <> 0 then fallos := fallos || 'c1 creó o editó una novedad'; end if;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  ok := false;
  begin
    insert into public.correos (cliente_id, etapa, asunto, enviar_at) values (c1, 'diseno', 'x', now());
  exception when insufficient_privilege then ok := true;
  end;
  select count(*) into n from public.correos;
  if not ok or n <> 0 then fallos := fallos || 'c1 ve o crea correos'; end if;
  v := v + 1;
  ok := false;
  begin
    perform public.tomar_correos();
  exception when insufficient_privilege then ok := true;
  end;
  if not ok then fallos := fallos || 'c1 pudo tomar la cola de correos'; end if;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', u4, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) into n from public.novedades where titulo = 'N solo c4';
  select count(*) into n2 from public.novedades;
  if n <> 1 or n2 <> 2 then fallos := fallos || format('c4 ve %s novedades, la suya=%s (esperado 2 y 1)', n2, n); end if;
  execute 'reset role';

  -- La cola entrega cada correo una sola vez.
  v := v + 1;
  select count(*) into n from public.tomar_correos() where asunto = 'Correo de c1';
  select count(*) into n2 from public.tomar_correos() where asunto = 'Correo de c1';
  if n <> 1 or n2 <> 0 then fallos := fallos || format('tomar_correos: %s y después %s (esperado 1 y 0)', n, n2); end if;

  -- c2 quedó en + IA (más arriba) y su tienda es Shopify: todos + Shopify + IA + Clientes o IA.
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) into n from public.novedades;
  select count(*) into n2 from public.novedades where titulo = 'N Clientes';
  if n <> 4 or n2 <> 0 then fallos := fallos || format('c2 ve %s novedades (esperado 4, sin la de solo Clientes)', n); end if;
  v := v + 1;
  select count(*) into n from public.novedades_vistas;
  if n <> 0 then fallos := fallos || 'c2 ve qué novedades leyó otro cliente'; end if;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) into n from public.novedades;
  if n <> 0 then fallos := fallos || 'c3 vencido ve novedades'; end if;
  execute 'reset role';

  -- c5 es + IA con la mensualidad cortada: cuenta como Tienda, solo ve la de todos.
  perform set_config('request.jwt.claims', json_build_object('sub', u5, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) into n from public.novedades;
  if n <> 1 then fallos := fallos || format('c5 ve %s novedades (esperado 1)', n); end if;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', u_admin, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  v := v + 1;
  select count(*) into n from public.novedades where titulo like 'N %';
  select count(*) into n2 from public.novedades_vistas where novedad_id = nov_todos;
  if n <> 9 or n2 <> 1 then fallos := fallos || format('admin ve %s de 9 novedades y %s de 1 lecturas', n, n2); end if;
  v := v + 1;
  begin
    insert into public.novedades (titulo) values ('N del admin');
    update public.novedades set publicada_at = now() where titulo = 'N del admin';
    get diagnostics n = row_count;
    if n <> 1 then fallos := fallos || 'admin no pudo publicar una novedad'; end if;
  exception when others then fallos := fallos || ('admin no pudo crear una novedad: ' || sqlerrm);
  end;
  execute 'reset role';

  v := v + 1;
  ok := false;
  begin
    insert into public.novedades (titulo, enlace) values ('Link malo', '//otro-sitio.com');
  exception when check_violation then ok := true;
  end;
  if not ok then fallos := fallos || 'se guardó una novedad con un link inválido'; end if;

  -- Borrar: la prueba no ejecuta DELETE (el conector de Supabase pide confirmación para
  -- cualquier borrado). Se verifica que cada tabla tenga su política de borrado solo para el staff.
  v := v + 1;
  select count(*) into n
  from pg_policies
  where schemaname = 'public' and cmd = 'DELETE'
    and qual like '%es_staff()%'
    and tablename in ('planes', 'clientes', 'preguntas', 'respuestas', 'tutoriales',
                      'pendientes', 'mensajes', 'pedidos_cambio', 'novedades');
  if n <> 9 then fallos := fallos || format('políticas de borrado del staff: %s de 9', n); end if;

  v := v + 1;
  select count(*) into n
  from pg_policies
  where schemaname = 'public' and cmd = 'DELETE' and qual not like '%es_staff()%';
  if n <> 0 then fallos := fallos || 'hay una política de borrado que no es solo del staff'; end if;

  -- ------------------------------------------------------------------------
  if cardinality(fallos) > 0 then
    raise exception 'PRUEBAS FALLIDAS (% de % verificaciones): %', cardinality(fallos), v, array_to_string(fallos, ' | ');
  end if;
  raise exception 'PRUEBAS OK: % verificaciones', v;
end $$;
