// Generado desde Supabase (generate_typescript_types). No editar a mano: regenerar tras cada migración.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      clientes: {
        Row: {
          created_at: string
          dominio: string | null
          email: string
          etapa: Database["public"]["Enums"]["etapa"]
          fecha_entrega: string | null
          id: string
          link_drive: string | null
          mantenimiento_activo: boolean
          nombre: string
          nombre_tienda: string
          plan_id: string
          plataforma: Database["public"]["Enums"]["plataforma"]
          rubro: string | null
          tipo_trabajo: Database["public"]["Enums"]["tipo_trabajo"]
          updated_at: string
          url_admin_tienda: string | null
          url_tienda: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dominio?: string | null
          email: string
          etapa?: Database["public"]["Enums"]["etapa"]
          fecha_entrega?: string | null
          id?: string
          link_drive?: string | null
          mantenimiento_activo?: boolean
          nombre: string
          nombre_tienda: string
          plan_id: string
          plataforma: Database["public"]["Enums"]["plataforma"]
          rubro?: string | null
          tipo_trabajo?: Database["public"]["Enums"]["tipo_trabajo"]
          updated_at?: string
          url_admin_tienda?: string | null
          url_tienda?: string | null
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          dominio?: string | null
          email?: string
          etapa?: Database["public"]["Enums"]["etapa"]
          fecha_entrega?: string | null
          id?: string
          link_drive?: string | null
          mantenimiento_activo?: boolean
          nombre?: string
          nombre_tienda?: string
          plan_id?: string
          plataforma?: Database["public"]["Enums"]["plataforma"]
          rubro?: string | null
          tipo_trabajo?: Database["public"]["Enums"]["tipo_trabajo"]
          updated_at?: string
          url_admin_tienda?: string | null
          url_tienda?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "planes"
            referencedColumns: ["id"]
          },
        ]
      }
      correos: {
        Row: {
          asunto: string
          cancelado_at: string | null
          cliente_id: string
          created_at: string
          enviado_at: string | null
          enviar_at: string
          error: string | null
          etapa: Database["public"]["Enums"]["etapa"]
          id: string
          intentos: number
          novedad_id: string | null
          texto: string
          tomado_at: string | null
        }
        ComputedFields: never
        Insert: {
          asunto: string
          cancelado_at?: string | null
          cliente_id: string
          created_at?: string
          enviado_at?: string | null
          enviar_at: string
          error?: string | null
          etapa: Database["public"]["Enums"]["etapa"]
          id?: string
          intentos?: number
          novedad_id?: string | null
          texto?: string
          tomado_at?: string | null
        }
        Update: {
          asunto?: string
          cancelado_at?: string | null
          cliente_id?: string
          created_at?: string
          enviado_at?: string | null
          enviar_at?: string
          error?: string | null
          etapa?: Database["public"]["Enums"]["etapa"]
          id?: string
          intentos?: number
          novedad_id?: string | null
          texto?: string
          tomado_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "correos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "correos_novedad_id_fkey"
            columns: ["novedad_id"]
            isOneToOne: false
            referencedRelation: "novedades"
            referencedColumns: ["id"]
          },
        ]
      }
      mensajes: {
        Row: {
          adjuntos: string[]
          autor_id: string | null
          cliente_id: string
          created_at: string
          de_zapien: boolean
          id: string
          leido_at: string | null
          texto: string
        }
        ComputedFields: never
        Insert: {
          adjuntos?: string[]
          autor_id?: string | null
          cliente_id: string
          created_at?: string
          de_zapien: boolean
          id?: string
          leido_at?: string | null
          texto?: string
        }
        Update: {
          adjuntos?: string[]
          autor_id?: string | null
          cliente_id?: string
          created_at?: string
          de_zapien?: boolean
          id?: string
          leido_at?: string | null
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensajes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      novedades: {
        Row: {
          cliente_id: string | null
          created_at: string
          enlace: string | null
          id: string
          planes: string[] | null
          plataformas: Database["public"]["Enums"]["plataforma"][] | null
          publicada_at: string | null
          texto: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          created_at?: string
          enlace?: string | null
          id?: string
          planes?: string[] | null
          plataformas?: Database["public"]["Enums"]["plataforma"][] | null
          publicada_at?: string | null
          texto?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          enlace?: string | null
          id?: string
          planes?: string[] | null
          plataformas?: Database["public"]["Enums"]["plataforma"][] | null
          publicada_at?: string | null
          texto?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "novedades_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      novedades_vistas: {
        Row: {
          novedad_id: string
          usuario_id: string
          vista_at: string
        }
        ComputedFields: never
        Insert: {
          novedad_id: string
          usuario_id: string
          vista_at?: string
        }
        Update: {
          novedad_id?: string
          usuario_id?: string
          vista_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "novedades_vistas_novedad_id_fkey"
            columns: ["novedad_id"]
            isOneToOne: false
            referencedRelation: "novedades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "novedades_vistas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos_cambio: {
        Row: {
          cliente_id: string
          created_at: string
          estado: Database["public"]["Enums"]["estado_pedido"]
          id: string
          mensaje_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_pedido"]
          id?: string
          mensaje_id: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_pedido"]
          id?: string
          mensaje_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_cambio_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_cambio_mensaje_id_fkey"
            columns: ["mensaje_id"]
            isOneToOne: true
            referencedRelation: "mensajes"
            referencedColumns: ["id"]
          },
        ]
      }
      pendientes: {
        Row: {
          cliente_id: string
          completado_at: string | null
          created_at: string
          descripcion: string | null
          estado: Database["public"]["Enums"]["estado_pendiente"]
          id: string
          orden: number
          tipo: Database["public"]["Enums"]["tipo_pendiente"]
          titulo: string
          tutorial_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          completado_at?: string | null
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_pendiente"]
          id?: string
          orden?: number
          tipo: Database["public"]["Enums"]["tipo_pendiente"]
          titulo: string
          tutorial_id?: string | null
          updated_at?: string
        }
        Update: {
          cliente_id?: string
          completado_at?: string | null
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_pendiente"]
          id?: string
          orden?: number
          tipo?: Database["public"]["Enums"]["tipo_pendiente"]
          titulo?: string
          tutorial_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pendientes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pendientes_tutorial_id_fkey"
            columns: ["tutorial_id"]
            isOneToOne: false
            referencedRelation: "tutoriales"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          bienvenida_vista_at: string | null
          created_at: string
          id: string
          nombre: string | null
          rol: Database["public"]["Enums"]["rol"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bienvenida_vista_at?: string | null
          created_at?: string
          id: string
          nombre?: string | null
          rol?: Database["public"]["Enums"]["rol"]
          updated_at?: string
        }
        Update: {
          bienvenida_vista_at?: string | null
          created_at?: string
          id?: string
          nombre?: string | null
          rol?: Database["public"]["Enums"]["rol"]
          updated_at?: string
        }
        Relationships: []
      }
      planes: {
        Row: {
          created_at: string
          id: string
          incluye: string[]
          mantenimiento_incluido: boolean
          nombre: string
          orden: number
          resumen: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          incluye?: string[]
          mantenimiento_incluido: boolean
          nombre: string
          orden: number
          resumen?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          incluye?: string[]
          mantenimiento_incluido?: boolean
          nombre?: string
          orden?: number
          resumen?: string
          updated_at?: string
        }
        Relationships: []
      }
      preguntas: {
        Row: {
          activa: boolean
          ayuda: string | null
          clave: string
          created_at: string
          id: string
          obligatoria: boolean
          opciones: string[] | null
          orden: number
          plan_minimo: string
          plataformas: Database["public"]["Enums"]["plataforma"][] | null
          texto: string
          tipo: Database["public"]["Enums"]["tipo_pregunta"]
          tipos_trabajo: Database["public"]["Enums"]["tipo_trabajo"][] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          ayuda?: string | null
          clave: string
          created_at?: string
          id?: string
          obligatoria?: boolean
          opciones?: string[] | null
          orden?: number
          plan_minimo?: string
          plataformas?: Database["public"]["Enums"]["plataforma"][] | null
          texto: string
          tipo?: Database["public"]["Enums"]["tipo_pregunta"]
          tipos_trabajo?: Database["public"]["Enums"]["tipo_trabajo"][] | null
          updated_at?: string
        }
        Update: {
          activa?: boolean
          ayuda?: string | null
          clave?: string
          created_at?: string
          id?: string
          obligatoria?: boolean
          opciones?: string[] | null
          orden?: number
          plan_minimo?: string
          plataformas?: Database["public"]["Enums"]["plataforma"][] | null
          texto?: string
          tipo?: Database["public"]["Enums"]["tipo_pregunta"]
          tipos_trabajo?: Database["public"]["Enums"]["tipo_trabajo"][] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "preguntas_plan_minimo_fkey"
            columns: ["plan_minimo"]
            isOneToOne: false
            referencedRelation: "planes"
            referencedColumns: ["id"]
          },
        ]
      }
      respuestas: {
        Row: {
          cliente_id: string
          created_at: string
          pregunta_id: string
          updated_at: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          pregunta_id: string
          updated_at?: string
          valor: string
        }
        Update: {
          cliente_id?: string
          created_at?: string
          pregunta_id?: string
          updated_at?: string
          valor?: string
        }
        Relationships: [
          {
            foreignKeyName: "respuestas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "respuestas_pregunta_id_fkey"
            columns: ["pregunta_id"]
            isOneToOne: false
            referencedRelation: "preguntas"
            referencedColumns: ["id"]
          },
        ]
      }
      tutoriales: {
        Row: {
          created_at: string
          descripcion: string | null
          id: string
          orden: number
          plan_minimo: string
          plataformas: Database["public"]["Enums"]["plataforma"][] | null
          publicado: boolean
          titulo: string
          updated_at: string
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          id?: string
          orden?: number
          plan_minimo?: string
          plataformas?: Database["public"]["Enums"]["plataforma"][] | null
          publicado?: boolean
          titulo: string
          updated_at?: string
          youtube_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          id?: string
          orden?: number
          plan_minimo?: string
          plataformas?: Database["public"]["Enums"]["plataforma"][] | null
          publicado?: boolean
          titulo?: string
          updated_at?: string
          youtube_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tutoriales_plan_minimo_fkey"
            columns: ["plan_minimo"]
            isOneToOne: false
            referencedRelation: "planes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      completar_pendiente: {
        Args: { p_pendiente_id: string }
        Returns: undefined
      }
      marcar_bienvenida_vista: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      marcar_mensajes_leidos: {
        Args: { p_cliente_id: string }
        Returns: undefined
      }
      mi_acceso: {
        Args: Record<PropertyKey, never>
        Returns: {
          cliente_id: string
          mantenimiento_activo: boolean
          plan_efectivo: string
          plan_id: string
          tiene_acceso: boolean
          vence_el: string
        }[]
      }
      mis_tutoriales: {
        Args: Record<PropertyKey, never>
        Returns: {
          bloqueado: boolean
          descripcion: string
          id: string
          orden: number
          plan_minimo: string
          plan_minimo_nombre: string
          titulo: string
          youtube_id: string
        }[]
      }
      tomar_correos: {
        Args: { p_id?: string }
        Returns: {
          asunto: string
          email: string
          id: string
          nombre: string
          nombre_tienda: string
          texto: string
        }[]
      }
    }
    Enums: {
      estado_pedido: "recibido" | "en_curso" | "listo"
      estado_pendiente: "pendiente" | "completado"
      etapa:
        | "formulario"
        | "diseno"
        | "carga_productos"
        | "revision"
        | "publicada"
      plataforma: "tiendanube" | "shopify" | "woocommerce"
      rol: "admin" | "equipo" | "cliente"
      tipo_pendiente:
        | "formulario"
        | "fotos_drive"
        | "acceso_colaborador"
        | "otro"
      tipo_trabajo: "tienda_nueva" | "rediseno"
      tipo_pregunta:
        | "texto"
        | "texto_largo"
        | "numero"
        | "email"
        | "telefono"
        | "opcion"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_pedido: ["recibido", "en_curso", "listo"],
      estado_pendiente: ["pendiente", "completado"],
      etapa: [
        "formulario",
        "diseno",
        "carga_productos",
        "revision",
        "publicada",
      ],
      plataforma: ["tiendanube", "shopify", "woocommerce"],
      rol: ["admin", "equipo", "cliente"],
      tipo_pendiente: [
        "formulario",
        "fotos_drive",
        "acceso_colaborador",
        "otro",
      ],
      tipo_trabajo: ["tienda_nueva", "rediseno"],
      tipo_pregunta: [
        "texto",
        "texto_largo",
        "numero",
        "email",
        "telefono",
        "opcion",
      ],
    },
  },
} as const
