-- Datos de referencia: los tres planes y las preguntas provisorias del formulario.
-- Los precios NO van en el repo (es público): se cargan directo en la base o desde el admin.

insert into public.planes
  (id, nombre, orden, mantenimiento_incluido, resumen, incluye)
values
  (
    'tienda', 'Tienda', 1, false,
    'Para empezar a vender sola.',
    array[
      'Creación o rediseño de tu tienda en Tiendanube, Shopify o WooCommerce',
      'Pagos y envíos conectados',
      'Carga de tus productos con fotos, precios y descripciones',
      'Fotos de tus productos con IA',
      'Control de stock simple',
      'Botón de WhatsApp y dominio conectados',
      '30 días de soporte después de la entrega',
      'Mantenimiento opcional: cambios de fotos, precios y banners'
    ]
  ),
  (
    'tienda_clientes', 'Tienda + Clientes', 2, true,
    'Para atraer más clientes.',
    array[
      'Todo lo de Tienda',
      'Sistema de clientes en GoHighLevel',
      'Cuentas de publicidad de Meta y TikTok listas para anunciar',
      'Conexión con tu control de stock',
      'Mantenimiento, cambios simples y soporte incluidos'
    ]
  ),
  (
    'tienda_clientes_ia', 'Tienda + Clientes + IA', 3, true,
    'Para no perder ningún cliente.',
    array[
      'Todo lo de Tienda + Clientes',
      'Agente de IA en tu tienda, WhatsApp, Instagram y Facebook',
      'Seguimiento de clientes con IA',
      'Entrenada con tus productos, tus precios y tu forma de hablar',
      'Herramienta, IA, mantenimiento y soporte incluidos'
    ]
  );

-- Preguntas provisorias: el dueño las termina de definir.
insert into public.preguntas (clave, texto, ayuda, tipo, opciones, orden)
values
  ('razon_social', 'Razón social', 'Como figura en AFIP/ARCA.', 'texto', null, 10),
  ('cuit', 'CUIT', 'Sin guiones: 20123456789.', 'numero', null, 20),
  ('condicion_iva', 'Condición frente al IVA', null, 'opcion',
    array['Monotributo', 'Responsable inscripto', 'Exento'], 30),
  ('direccion_fiscal', 'Dirección fiscal', 'Calle, número, localidad y provincia.', 'texto', null, 40),
  ('dni_titular', 'DNI del titular', null, 'numero', null, 50),
  ('telefono', 'Teléfono de contacto', 'Con código de área.', 'telefono', null, 60);
