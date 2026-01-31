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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: string | null
          metadata: Json | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_assignments: {
        Row: {
          agent_id: string
          created_at: string | null
          id: string
          last_contacted_at: string | null
          next_followup_at: string | null
          notes: string | null
          seller_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          agent_id: string
          created_at?: string | null
          id?: string
          last_contacted_at?: string | null
          next_followup_at?: string | null
          notes?: string | null
          seller_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          created_at?: string | null
          id?: string
          last_contacted_at?: string | null
          next_followup_at?: string | null
          notes?: string | null
          seller_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_assignments_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_assignments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_intent_signals: {
        Row: {
          created_at: string | null
          id: string
          session_id: string
          signal_data: Json | null
          signal_type: string
          user_id: string | null
          weight: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          session_id: string
          signal_data?: Json | null
          signal_type: string
          user_id?: string | null
          weight?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          session_id?: string
          signal_data?: Json | null
          signal_type?: string
          user_id?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      buyer_intent_snapshots: {
        Row: {
          category_interests: Json | null
          created_at: string | null
          decay_factor: number | null
          id: string
          intent_score: number | null
          intent_stage: string | null
          last_signal_at: string | null
          product_interests: Json | null
          search_patterns: Json | null
          session_id: string | null
          signals_count: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          category_interests?: Json | null
          created_at?: string | null
          decay_factor?: number | null
          id?: string
          intent_score?: number | null
          intent_stage?: string | null
          last_signal_at?: string | null
          product_interests?: Json | null
          search_patterns?: Json | null
          session_id?: string | null
          signals_count?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          category_interests?: Json | null
          created_at?: string | null
          decay_factor?: number | null
          id?: string
          intent_score?: number | null
          intent_stage?: string | null
          last_signal_at?: string | null
          product_interests?: Json | null
          search_patterns?: Json | null
          session_id?: string | null
          signals_count?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          level: number | null
          name: string
          parent_id: string | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          level?: number | null
          name: string
          parent_id?: string | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          level?: number | null
          name?: string
          parent_id?: string | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_activities: {
        Row: {
          activity_type: string
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          deal_id: string
          description: string | null
          id: string
          outcome: string | null
          scheduled_at: string | null
        }
        Insert: {
          activity_type: string
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          deal_id: string
          description?: string | null
          id?: string
          outcome?: string | null
          scheduled_at?: string | null
        }
        Update: {
          activity_type?: string
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          deal_id?: string
          description?: string | null
          id?: string
          outcome?: string | null
          scheduled_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deal_activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deal_tracking"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_stage_history: {
        Row: {
          changed_by: string | null
          created_at: string | null
          deal_id: string
          from_stage_id: string | null
          id: string
          notes: string | null
          time_in_stage: unknown
          to_stage_id: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string | null
          deal_id: string
          from_stage_id?: string | null
          id?: string
          notes?: string | null
          time_in_stage?: unknown
          to_stage_id: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string | null
          deal_id?: string
          from_stage_id?: string | null
          id?: string
          notes?: string | null
          time_in_stage?: unknown
          to_stage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_stage_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deal_tracking"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_from_stage_id_fkey"
            columns: ["from_stage_id"]
            isOneToOne: false
            referencedRelation: "deal_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_stage_history_to_stage_id_fkey"
            columns: ["to_stage_id"]
            isOneToOne: false
            referencedRelation: "deal_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_stages: {
        Row: {
          color: string | null
          created_at: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          is_final: boolean | null
          is_lost: boolean | null
          is_won: boolean | null
          name: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          is_final?: boolean | null
          is_lost?: boolean | null
          is_won?: boolean | null
          name: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          is_final?: boolean | null
          is_lost?: boolean | null
          is_won?: boolean | null
          name?: string
        }
        Relationships: []
      }
      deal_tracking: {
        Row: {
          actual_close_date: string | null
          competitor_name: string | null
          created_at: string | null
          current_stage_id: string | null
          deal_value: number | null
          expected_close_date: string | null
          id: string
          lead_id: string
          lost_reason: string | null
          next_action: string | null
          next_action_date: string | null
          notes: string | null
          probability: number | null
          seller_id: string
          updated_at: string | null
        }
        Insert: {
          actual_close_date?: string | null
          competitor_name?: string | null
          created_at?: string | null
          current_stage_id?: string | null
          deal_value?: number | null
          expected_close_date?: string | null
          id?: string
          lead_id: string
          lost_reason?: string | null
          next_action?: string | null
          next_action_date?: string | null
          notes?: string | null
          probability?: number | null
          seller_id: string
          updated_at?: string | null
        }
        Update: {
          actual_close_date?: string | null
          competitor_name?: string | null
          created_at?: string | null
          current_stage_id?: string | null
          deal_value?: number | null
          expected_close_date?: string | null
          id?: string
          lead_id?: string
          lost_reason?: string | null
          next_action?: string | null
          next_action_date?: string | null
          notes?: string | null
          probability?: number | null
          seller_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deal_tracking_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "deal_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_tracking_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_tracking_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_price_history: {
        Row: {
          base_price: number
          calculated_price: number
          created_at: string | null
          demand_factor: number | null
          final_price: number
          geography_multiplier: number | null
          geography_tier: string | null
          id: string
          intent_multiplier: number | null
          intent_score: number | null
          lead_id: string
          pricing_breakdown: Json | null
          urgency_level: string | null
          urgency_multiplier: number | null
        }
        Insert: {
          base_price: number
          calculated_price: number
          created_at?: string | null
          demand_factor?: number | null
          final_price: number
          geography_multiplier?: number | null
          geography_tier?: string | null
          id?: string
          intent_multiplier?: number | null
          intent_score?: number | null
          lead_id: string
          pricing_breakdown?: Json | null
          urgency_level?: string | null
          urgency_multiplier?: number | null
        }
        Update: {
          base_price?: number
          calculated_price?: number
          created_at?: string | null
          demand_factor?: number | null
          final_price?: number
          geography_multiplier?: number | null
          geography_tier?: string | null
          id?: string
          intent_multiplier?: number | null
          intent_score?: number | null
          lead_id?: string
          pricing_breakdown?: Json | null
          urgency_level?: string | null
          urgency_multiplier?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_price_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_pricing_config: {
        Row: {
          base_price: number
          category_id: string | null
          created_at: string | null
          demand_factor_base: number | null
          geography_premium: Json | null
          id: string
          intent_multiplier_high: number | null
          intent_multiplier_low: number | null
          intent_multiplier_medium: number | null
          is_active: boolean | null
          max_price: number | null
          min_price: number | null
          updated_at: string | null
          urgency_multiplier_critical: number | null
          urgency_multiplier_normal: number | null
          urgency_multiplier_urgent: number | null
        }
        Insert: {
          base_price?: number
          category_id?: string | null
          created_at?: string | null
          demand_factor_base?: number | null
          geography_premium?: Json | null
          id?: string
          intent_multiplier_high?: number | null
          intent_multiplier_low?: number | null
          intent_multiplier_medium?: number | null
          is_active?: boolean | null
          max_price?: number | null
          min_price?: number | null
          updated_at?: string | null
          urgency_multiplier_critical?: number | null
          urgency_multiplier_normal?: number | null
          urgency_multiplier_urgent?: number | null
        }
        Update: {
          base_price?: number
          category_id?: string | null
          created_at?: string | null
          demand_factor_base?: number | null
          geography_premium?: Json | null
          id?: string
          intent_multiplier_high?: number | null
          intent_multiplier_low?: number | null
          intent_multiplier_medium?: number | null
          is_active?: boolean | null
          max_price?: number | null
          min_price?: number | null
          updated_at?: string | null
          urgency_multiplier_critical?: number | null
          urgency_multiplier_normal?: number | null
          urgency_multiplier_urgent?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_pricing_config_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_purchases: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          lead_id: string
          payment_status: string | null
          seller_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          lead_id: string
          payment_status?: string | null
          seller_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          lead_id?: string
          payment_status?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_purchases_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_purchases_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_routing_config: {
        Row: {
          category_id: string | null
          created_at: string | null
          escalation_delay_hours: number | null
          id: string
          max_routing_attempts: number | null
          priority_boost_for_premium: boolean | null
          response_timeout_hours: number | null
          updated_at: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          escalation_delay_hours?: number | null
          id?: string
          max_routing_attempts?: number | null
          priority_boost_for_premium?: boolean | null
          response_timeout_hours?: number | null
          updated_at?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          escalation_delay_hours?: number | null
          id?: string
          max_routing_attempts?: number | null
          priority_boost_for_premium?: boolean | null
          response_timeout_hours?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_routing_config_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_routing_history: {
        Row: {
          assigned_at: string | null
          created_at: string | null
          id: string
          lead_id: string
          notes: string | null
          response_at: string | null
          seller_id: string
          status: string | null
          timeout_at: string | null
        }
        Insert: {
          assigned_at?: string | null
          created_at?: string | null
          id?: string
          lead_id: string
          notes?: string | null
          response_at?: string | null
          seller_id: string
          status?: string | null
          timeout_at?: string | null
        }
        Update: {
          assigned_at?: string | null
          created_at?: string | null
          id?: string
          lead_id?: string
          notes?: string | null
          response_at?: string | null
          seller_id?: string
          status?: string | null
          timeout_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_routing_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_routing_history_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          assigned_agent_id: string | null
          auto_expired_at: string | null
          buyer_id: string
          contacted_at: string | null
          converted_at: string | null
          created_at: string | null
          current_seller_assigned_at: string | null
          escalation_level: number | null
          expires_at: string | null
          id: string
          is_paid: boolean | null
          lead_score: number | null
          message: string | null
          notes: string | null
          previous_sellers: Json | null
          priority_score: number | null
          product_id: string | null
          quantity: number | null
          quantity_unit: string | null
          requirement_id: string | null
          response_deadline: string | null
          routing_attempts: number | null
          routing_status: string | null
          seller_id: string
          status: Database["public"]["Enums"]["lead_status"] | null
          updated_at: string | null
        }
        Insert: {
          assigned_agent_id?: string | null
          auto_expired_at?: string | null
          buyer_id: string
          contacted_at?: string | null
          converted_at?: string | null
          created_at?: string | null
          current_seller_assigned_at?: string | null
          escalation_level?: number | null
          expires_at?: string | null
          id?: string
          is_paid?: boolean | null
          lead_score?: number | null
          message?: string | null
          notes?: string | null
          previous_sellers?: Json | null
          priority_score?: number | null
          product_id?: string | null
          quantity?: number | null
          quantity_unit?: string | null
          requirement_id?: string | null
          response_deadline?: string | null
          routing_attempts?: number | null
          routing_status?: string | null
          seller_id: string
          status?: Database["public"]["Enums"]["lead_status"] | null
          updated_at?: string | null
        }
        Update: {
          assigned_agent_id?: string | null
          auto_expired_at?: string | null
          buyer_id?: string
          contacted_at?: string | null
          converted_at?: string | null
          created_at?: string | null
          current_seller_assigned_at?: string | null
          escalation_level?: number | null
          expires_at?: string | null
          id?: string
          is_paid?: boolean | null
          lead_score?: number | null
          message?: string | null
          notes?: string | null
          previous_sellers?: Json | null
          priority_score?: number | null
          product_id?: string | null
          quantity?: number | null
          quantity_unit?: string | null
          requirement_id?: string | null
          response_deadline?: string | null
          routing_attempts?: number | null
          routing_status?: string | null
          seller_id?: string
          status?: Database["public"]["Enums"]["lead_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_assigned_agent_id_fkey"
            columns: ["assigned_agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          description: string | null
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: Json
        }
        Insert: {
          description?: string | null
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: Json
        }
        Update: {
          description?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "platform_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_views: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          product_id: string
          session_id: string | null
          user_agent: string | null
          user_id: string | null
          view_duration: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          product_id: string
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          view_duration?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          product_id?: string
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          view_duration?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_views_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_views_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string | null
          description: string | null
          enquiry_count: number | null
          id: string
          images: Json | null
          is_active: boolean | null
          is_featured: boolean | null
          min_order_quantity: number | null
          moq_unit: string | null
          name: string
          price_max: number | null
          price_min: number | null
          price_unit: string | null
          seller_id: string
          slug: string
          specifications: Json | null
          tags: string[] | null
          updated_at: string | null
          video_url: string | null
          view_count: number | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          enquiry_count?: number | null
          id?: string
          images?: Json | null
          is_active?: boolean | null
          is_featured?: boolean | null
          min_order_quantity?: number | null
          moq_unit?: string | null
          name: string
          price_max?: number | null
          price_min?: number | null
          price_unit?: string | null
          seller_id: string
          slug: string
          specifications?: Json | null
          tags?: string[] | null
          updated_at?: string | null
          video_url?: string | null
          view_count?: number | null
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          enquiry_count?: number | null
          id?: string
          images?: Json | null
          is_active?: boolean | null
          is_featured?: boolean | null
          min_order_quantity?: number | null
          moq_unit?: string | null
          name?: string
          price_max?: number | null
          price_min?: number | null
          price_unit?: string | null
          seller_id?: string
          slug?: string
          specifications?: Json | null
          tags?: string[] | null
          updated_at?: string | null
          video_url?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
        }
        Relationships: []
      }
      requirement_responses: {
        Row: {
          attachments: Json | null
          created_at: string | null
          delivery_time: string | null
          id: string
          is_shortlisted: boolean | null
          message: string
          quoted_price: number | null
          requirement_id: string
          seller_id: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          created_at?: string | null
          delivery_time?: string | null
          id?: string
          is_shortlisted?: boolean | null
          message: string
          quoted_price?: number | null
          requirement_id: string
          seller_id: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          created_at?: string | null
          delivery_time?: string | null
          id?: string
          is_shortlisted?: boolean | null
          message?: string
          quoted_price?: number | null
          requirement_id?: string
          seller_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "requirement_responses_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requirement_responses_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      requirements: {
        Row: {
          attachments: Json | null
          budget_max: number | null
          budget_min: number | null
          buyer_id: string
          category_id: string | null
          created_at: string | null
          delivery_timeline: string | null
          description: string
          expires_at: string | null
          id: string
          location: string | null
          quantity: number | null
          quantity_unit: string | null
          response_count: number | null
          status: Database["public"]["Enums"]["requirement_status"] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          budget_max?: number | null
          budget_min?: number | null
          buyer_id: string
          category_id?: string | null
          created_at?: string | null
          delivery_timeline?: string | null
          description: string
          expires_at?: string | null
          id?: string
          location?: string | null
          quantity?: number | null
          quantity_unit?: string | null
          response_count?: number | null
          status?: Database["public"]["Enums"]["requirement_status"] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          budget_max?: number | null
          budget_min?: number | null
          buyer_id?: string
          category_id?: string | null
          created_at?: string | null
          delivery_timeline?: string | null
          description?: string
          expires_at?: string | null
          id?: string
          location?: string | null
          quantity?: number | null
          quantity_unit?: string | null
          response_count?: number | null
          status?: Database["public"]["Enums"]["requirement_status"] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "requirements_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requirements_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          admin_response: string | null
          buyer_id: string
          created_at: string | null
          id: string
          is_verified_purchase: boolean | null
          is_visible: boolean | null
          lead_id: string | null
          rating: number
          review: string | null
          seller_id: string
          title: string | null
          updated_at: string | null
        }
        Insert: {
          admin_response?: string | null
          buyer_id: string
          created_at?: string | null
          id?: string
          is_verified_purchase?: boolean | null
          is_visible?: boolean | null
          lead_id?: string | null
          rating: number
          review?: string | null
          seller_id: string
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_response?: string | null
          buyer_id?: string
          created_at?: string | null
          id?: string
          is_verified_purchase?: boolean | null
          is_visible?: boolean | null
          lead_id?: string | null
          rating?: number
          review?: string | null
          seller_id?: string
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_suppliers: {
        Row: {
          buyer_id: string
          created_at: string | null
          id: string
          notes: string | null
          seller_id: string
        }
        Insert: {
          buyer_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          seller_id: string
        }
        Update: {
          buyer_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_suppliers_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_suppliers_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      search_ranking_config: {
        Row: {
          created_at: string | null
          description: string | null
          factor_name: string
          id: string
          is_active: boolean | null
          updated_at: string | null
          weight: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          factor_name: string
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
          weight?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          factor_name?: string
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      seller_availability: {
        Row: {
          auto_response_enabled: boolean | null
          available_from: string | null
          available_to: string | null
          created_at: string | null
          id: string
          is_available: boolean | null
          last_lead_received_at: string | null
          leads_received_today: number | null
          max_leads_per_day: number | null
          seller_id: string
          timezone: string | null
          updated_at: string | null
          vacation_mode: boolean | null
          vacation_until: string | null
        }
        Insert: {
          auto_response_enabled?: boolean | null
          available_from?: string | null
          available_to?: string | null
          created_at?: string | null
          id?: string
          is_available?: boolean | null
          last_lead_received_at?: string | null
          leads_received_today?: number | null
          max_leads_per_day?: number | null
          seller_id: string
          timezone?: string | null
          updated_at?: string | null
          vacation_mode?: boolean | null
          vacation_until?: string | null
        }
        Update: {
          auto_response_enabled?: boolean | null
          available_from?: string | null
          available_to?: string | null
          created_at?: string | null
          id?: string
          is_available?: boolean | null
          last_lead_received_at?: string | null
          leads_received_today?: number | null
          max_leads_per_day?: number | null
          seller_id?: string
          timezone?: string | null
          updated_at?: string | null
          vacation_mode?: boolean | null
          vacation_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_availability_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_profiles: {
        Row: {
          address: string | null
          annual_turnover: string | null
          approved_at: string | null
          approved_by: string | null
          avg_response_time: number | null
          banner_url: string | null
          brand_names: string[] | null
          business_category: string | null
          business_name: string
          business_type: string | null
          certifications: string[] | null
          city: string | null
          converted_leads: number | null
          country: string | null
          created_at: string | null
          description: string | null
          email: string | null
          employee_count: string | null
          established_year: number | null
          export_countries: string[] | null
          gst_number: string | null
          id: string
          leads_reset_at: string | null
          leads_used_this_month: number | null
          logo_url: string | null
          manufacturing_capacity: string | null
          niches: string[] | null
          pan_number: string | null
          payment_modes: string[] | null
          phone: string | null
          pincode: string | null
          quality_standards: string[] | null
          rejection_reason: string | null
          response_rate: number | null
          slug: string | null
          social_links: Json | null
          state: string | null
          status: Database["public"]["Enums"]["seller_status"] | null
          subscription_ends_at: string | null
          subscription_plan_id: string | null
          subscription_starts_at: string | null
          total_leads: number | null
          trust_score: number | null
          updated_at: string | null
          user_id: string
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          verified_at: string | null
          website: string | null
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          annual_turnover?: string | null
          approved_at?: string | null
          approved_by?: string | null
          avg_response_time?: number | null
          banner_url?: string | null
          brand_names?: string[] | null
          business_category?: string | null
          business_name: string
          business_type?: string | null
          certifications?: string[] | null
          city?: string | null
          converted_leads?: number | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          employee_count?: string | null
          established_year?: number | null
          export_countries?: string[] | null
          gst_number?: string | null
          id?: string
          leads_reset_at?: string | null
          leads_used_this_month?: number | null
          logo_url?: string | null
          manufacturing_capacity?: string | null
          niches?: string[] | null
          pan_number?: string | null
          payment_modes?: string[] | null
          phone?: string | null
          pincode?: string | null
          quality_standards?: string[] | null
          rejection_reason?: string | null
          response_rate?: number | null
          slug?: string | null
          social_links?: Json | null
          state?: string | null
          status?: Database["public"]["Enums"]["seller_status"] | null
          subscription_ends_at?: string | null
          subscription_plan_id?: string | null
          subscription_starts_at?: string | null
          total_leads?: number | null
          trust_score?: number | null
          updated_at?: string | null
          user_id: string
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          verified_at?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          annual_turnover?: string | null
          approved_at?: string | null
          approved_by?: string | null
          avg_response_time?: number | null
          banner_url?: string | null
          brand_names?: string[] | null
          business_category?: string | null
          business_name?: string
          business_type?: string | null
          certifications?: string[] | null
          city?: string | null
          converted_leads?: number | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          employee_count?: string | null
          established_year?: number | null
          export_countries?: string[] | null
          gst_number?: string | null
          id?: string
          leads_reset_at?: string | null
          leads_used_this_month?: number | null
          logo_url?: string | null
          manufacturing_capacity?: string | null
          niches?: string[] | null
          pan_number?: string | null
          payment_modes?: string[] | null
          phone?: string | null
          pincode?: string | null
          quality_standards?: string[] | null
          rejection_reason?: string | null
          response_rate?: number | null
          slug?: string | null
          social_links?: Json | null
          state?: string | null
          status?: Database["public"]["Enums"]["seller_status"] | null
          subscription_ends_at?: string | null
          subscription_plan_id?: string | null
          subscription_starts_at?: string | null
          total_leads?: number | null
          trust_score?: number | null
          updated_at?: string | null
          user_id?: string
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          verified_at?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_profiles_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_profiles_subscription_plan_id_fkey"
            columns: ["subscription_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_history: {
        Row: {
          amount_paid: number
          created_at: string | null
          ends_at: string
          id: string
          is_renewal: boolean | null
          payment_method: string | null
          payment_reference: string | null
          plan_id: string
          seller_id: string
          starts_at: string
        }
        Insert: {
          amount_paid: number
          created_at?: string | null
          ends_at: string
          id?: string
          is_renewal?: boolean | null
          payment_method?: string | null
          payment_reference?: string | null
          plan_id: string
          seller_id: string
          starts_at: string
        }
        Update: {
          amount_paid?: number
          created_at?: string | null
          ends_at?: string
          id?: string
          is_renewal?: boolean | null
          payment_method?: string | null
          payment_reference?: string | null
          plan_id?: string
          seller_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_history_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_history_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          analytics_access: boolean | null
          created_at: string | null
          description: string | null
          featured_products: number | null
          features: Json | null
          id: string
          is_active: boolean | null
          leads_per_month: number
          name: string
          price_monthly: number
          price_yearly: number
          priority_ranking: number | null
          show_contact_details: boolean | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string | null
          verified_badge: boolean | null
        }
        Insert: {
          analytics_access?: boolean | null
          created_at?: string | null
          description?: string | null
          featured_products?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          leads_per_month?: number
          name: string
          price_monthly?: number
          price_yearly?: number
          priority_ranking?: number | null
          show_contact_details?: boolean | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string | null
          verified_badge?: boolean | null
        }
        Update: {
          analytics_access?: boolean | null
          created_at?: string | null
          description?: string | null
          featured_products?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          leads_per_month?: number
          name?: string
          price_monthly?: number
          price_yearly?: number
          priority_ranking?: number | null
          show_contact_details?: boolean | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string | null
          verified_badge?: boolean | null
        }
        Relationships: []
      }
      verification_documents: {
        Row: {
          created_at: string | null
          document_type: string
          document_url: string
          id: string
          rejection_reason: string | null
          seller_id: string
          status: Database["public"]["Enums"]["verification_status"] | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string | null
          document_type: string
          document_url: string
          id?: string
          rejection_reason?: string | null
          seller_id: string
          status?: Database["public"]["Enums"]["verification_status"] | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string | null
          document_type?: string
          document_url?: string
          id?: string
          rejection_reason?: string | null
          seller_id?: string
          status?: Database["public"]["Enums"]["verification_status"] | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_documents_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "seller_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_documents_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_buyer_intent: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      calculate_lead_price: {
        Args: {
          p_geography_tier?: string
          p_intent_score?: number
          p_lead_id: string
          p_urgency?: string
        }
        Returns: Json
      }
      calculate_search_rank: {
        Args: {
          p_buyer_id?: string
          p_product_id: string
          p_search_query?: string
        }
        Returns: number
      }
      check_lead_timeouts: { Args: never; Returns: number }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["user_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_seller: { Args: { _user_id: string }; Returns: boolean }
      route_lead_to_seller: { Args: { p_lead_id: string }; Returns: Json }
      update_deal_stage: {
        Args: { p_deal_id: string; p_new_stage_id: string; p_notes?: string }
        Returns: Json
      }
    }
    Enums: {
      lead_status:
        | "new"
        | "contacted"
        | "interested"
        | "converted"
        | "lost"
        | "expired"
      requirement_status:
        | "open"
        | "in_progress"
        | "fulfilled"
        | "closed"
        | "expired"
      seller_status: "pending" | "approved" | "rejected" | "suspended"
      subscription_tier: "free" | "basic" | "pro" | "premium"
      user_role: "buyer" | "seller" | "sales_agent" | "admin" | "super_admin"
      verification_status: "unverified" | "pending" | "verified" | "rejected"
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
      lead_status: [
        "new",
        "contacted",
        "interested",
        "converted",
        "lost",
        "expired",
      ],
      requirement_status: [
        "open",
        "in_progress",
        "fulfilled",
        "closed",
        "expired",
      ],
      seller_status: ["pending", "approved", "rejected", "suspended"],
      subscription_tier: ["free", "basic", "pro", "premium"],
      user_role: ["buyer", "seller", "sales_agent", "admin", "super_admin"],
      verification_status: ["unverified", "pending", "verified", "rejected"],
    },
  },
} as const
