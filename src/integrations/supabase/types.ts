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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          category_id: string | null
          claim_link: string | null
          created_at: string
          description: string | null
          id: string
          image: string | null
          is_free: boolean
          name: string
          price: number
          sort_order: number
          status: string
          updated_at: string
          whatsapp_message: string | null
        }
        Insert: {
          category_id?: string | null
          claim_link?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          is_free?: boolean
          name: string
          price?: number
          sort_order?: number
          status?: string
          updated_at?: string
          whatsapp_message?: string | null
        }
        Update: {
          category_id?: string | null
          claim_link?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          is_free?: boolean
          name?: string
          price?: number
          sort_order?: number
          status?: string
          updated_at?: string
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_redemptions: {
        Row: {
          coupon_id: string
          email: string
          id: string
          redeemed_at: string
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          coupon_id: string
          email: string
          id?: string
          redeemed_at?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          coupon_id?: string
          email?: string
          id?: string
          redeemed_at?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          applies_to: string
          code: string
          created_at: string
          created_by: string | null
          discount_percent: number
          expires_at: string
          id: string
          is_active: boolean
          max_redemptions: number
          min_order_amount: number
          updated_at: string
        }
        Insert: {
          applies_to?: string
          code: string
          created_at?: string
          created_by?: string | null
          discount_percent: number
          expires_at: string
          id?: string
          is_active?: boolean
          max_redemptions: number
          min_order_amount?: number
          updated_at?: string
        }
        Update: {
          applies_to?: string
          code?: string
          created_at?: string
          created_by?: string | null
          discount_percent?: number
          expires_at?: string
          id?: string
          is_active?: boolean
          max_redemptions?: number
          min_order_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      currency_rates: {
        Row: {
          created_at: string
          currency_code: string
          currency_name: string
          id: string
          is_default: boolean
          rate_to_pkr: number
          symbol: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency_code: string
          currency_name: string
          id?: string
          is_default?: boolean
          rate_to_pkr?: number
          symbol: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency_code?: string
          currency_name?: string
          id?: string
          is_default?: boolean
          rate_to_pkr?: number
          symbol?: string
          updated_at?: string
        }
        Relationships: []
      }
      digital_packs: {
        Row: {
          category_id: string | null
          claim_link: string | null
          created_at: string
          description: string | null
          id: string
          image: string | null
          is_free: boolean
          name: string
          price: number
          sort_order: number
          status: string
          updated_at: string
          whatsapp_message: string | null
        }
        Insert: {
          category_id?: string | null
          claim_link?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          is_free?: boolean
          name: string
          price?: number
          sort_order?: number
          status?: string
          updated_at?: string
          whatsapp_message?: string | null
        }
        Update: {
          category_id?: string | null
          claim_link?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          is_free?: boolean
          name?: string
          price?: number
          sort_order?: number
          status?: string
          updated_at?: string
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "digital_packs_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      earnings_entries: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          id: string
          notes: string | null
          product_id: string | null
          product_type: string | null
          sale_date: string
          source: string
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          notes?: string | null
          product_id?: string | null
          product_type?: string | null
          sale_date?: string
          source?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          notes?: string | null
          product_id?: string | null
          product_type?: string | null
          sale_date?: string
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      live_tools: {
        Row: {
          created_at: string
          discount: string
          id: string
          is_active: boolean
          logo: string
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          discount?: string
          id?: string
          is_active?: boolean
          logo?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          discount?: string
          id?: string
          is_active?: boolean
          logo?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          id: string
          page_path: string
          product_id: string | null
          referrer: string | null
          user_agent: string | null
          visitor_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          page_path: string
          product_id?: string | null
          referrer?: string | null
          user_agent?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          page_path?: string
          product_id?: string | null
          referrer?: string | null
          user_agent?: string | null
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_views_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          content: Json
          created_at: string
          id: string
          is_published: boolean
          meta_description: string | null
          meta_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: Json
          created_at?: string
          id?: string
          is_published?: boolean
          meta_description?: string | null
          meta_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          is_published?: boolean
          meta_description?: string | null
          meta_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      popup_settings: {
        Row: {
          animation: string | null
          bg_color: string | null
          button_color: string | null
          button_text_color: string | null
          created_at: string
          cta_link: string
          cta_text: string
          delay_seconds: number
          enabled: boolean
          icon: string | null
          id: string
          message: string
          overlay_blur: boolean | null
          position: string | null
          show_confetti: boolean | null
          template: string
          text_color: string | null
          title: string
          updated_at: string
        }
        Insert: {
          animation?: string | null
          bg_color?: string | null
          button_color?: string | null
          button_text_color?: string | null
          created_at?: string
          cta_link?: string
          cta_text?: string
          delay_seconds?: number
          enabled?: boolean
          icon?: string | null
          id?: string
          message?: string
          overlay_blur?: boolean | null
          position?: string | null
          show_confetti?: boolean | null
          template?: string
          text_color?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          animation?: string | null
          bg_color?: string | null
          button_color?: string | null
          button_text_color?: string | null
          created_at?: string
          cta_link?: string
          cta_text?: string
          delay_seconds?: number
          enabled?: boolean
          icon?: string | null
          id?: string
          message?: string
          overlay_blur?: boolean | null
          position?: string | null
          show_confetti?: boolean | null
          template?: string
          text_color?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          product_id: string
          question: string
          sort_order: number
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          product_id: string
          question: string
          sort_order?: number
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          product_id?: string
          question?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_faqs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_features: {
        Row: {
          created_at: string
          feature: string
          id: string
          product_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          feature: string
          id?: string
          product_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          feature?: string
          id?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_features_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_plans: {
        Row: {
          created_at: string
          discount: number
          discounted_price: number
          features: string[] | null
          id: string
          name: string
          original_price: number
          period: string
          popular: boolean | null
          product_id: string
        }
        Insert: {
          created_at?: string
          discount?: number
          discounted_price?: number
          features?: string[] | null
          id?: string
          name: string
          original_price?: number
          period?: string
          popular?: boolean | null
          product_id: string
        }
        Update: {
          created_at?: string
          discount?: number
          discounted_price?: number
          features?: string[] | null
          id?: string
          name?: string
          original_price?: number
          period?: string
          popular?: boolean | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          image: string | null
          name: string
          price: number
          sort_order: number
          status: string
          stock: number
          updated_at: string
          whatsapp_message: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          name: string
          price?: number
          sort_order?: number
          status?: string
          stock?: number
          updated_at?: string
          whatsapp_message?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          name?: string
          price?: number
          sort_order?: number
          status?: string
          stock?: number
          updated_at?: string
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          address: string | null
          business_hours: string | null
          city: string | null
          copyright_text: string | null
          country: string | null
          created_at: string
          email: string | null
          facebook_url: string | null
          favicon_url: string | null
          footer_text: string | null
          founder_name: string | null
          hero_stat_access: string | null
          hero_stat_access_label: string | null
          hero_stat_customers: string | null
          hero_stat_customers_label: string | null
          hero_stat_rating: string | null
          hero_stat_rating_label: string | null
          id: string
          instagram_url: string | null
          linkedin_url: string | null
          logo_url: string | null
          meta_description: string | null
          meta_keywords: string | null
          meta_title: string | null
          phone: string | null
          site_name: string
          tagline: string | null
          tiktok_url: string | null
          twitter_url: string | null
          updated_at: string
          whatsapp_channel_url: string | null
          whatsapp_number: string | null
          youtube_url: string | null
        }
        Insert: {
          address?: string | null
          business_hours?: string | null
          city?: string | null
          copyright_text?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          facebook_url?: string | null
          favicon_url?: string | null
          footer_text?: string | null
          founder_name?: string | null
          hero_stat_access?: string | null
          hero_stat_access_label?: string | null
          hero_stat_customers?: string | null
          hero_stat_customers_label?: string | null
          hero_stat_rating?: string | null
          hero_stat_rating_label?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          logo_url?: string | null
          meta_description?: string | null
          meta_keywords?: string | null
          meta_title?: string | null
          phone?: string | null
          site_name?: string
          tagline?: string | null
          tiktok_url?: string | null
          twitter_url?: string | null
          updated_at?: string
          whatsapp_channel_url?: string | null
          whatsapp_number?: string | null
          youtube_url?: string | null
        }
        Update: {
          address?: string | null
          business_hours?: string | null
          city?: string | null
          copyright_text?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          facebook_url?: string | null
          favicon_url?: string | null
          footer_text?: string | null
          founder_name?: string | null
          hero_stat_access?: string | null
          hero_stat_access_label?: string | null
          hero_stat_customers?: string | null
          hero_stat_customers_label?: string | null
          hero_stat_rating?: string | null
          hero_stat_rating_label?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          logo_url?: string | null
          meta_description?: string | null
          meta_keywords?: string | null
          meta_title?: string | null
          phone?: string | null
          site_name?: string
          tagline?: string | null
          tiktok_url?: string | null
          twitter_url?: string | null
          updated_at?: string
          whatsapp_channel_url?: string | null
          whatsapp_number?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          rating: number
          role: string
          sort_order: number
          text: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          rating?: number
          role: string
          sort_order?: number
          text: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          rating?: number
          role?: string
          sort_order?: number
          text?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      redeem_coupon: {
        Args: {
          p_code: string
          p_email: string
          p_target_id?: string
          p_target_type?: string
          p_order_amount?: number
        }
        Returns: {
          code: string
          coupon_id: string
          discount_percent: number
          expires_at: string
          max_redemptions: number
          message: string
          success: boolean
          used_redemptions: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
