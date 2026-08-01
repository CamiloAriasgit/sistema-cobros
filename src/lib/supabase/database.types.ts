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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      cash_flow: {
        Row: {
          amount: number
          collector_id: string | null
          created_at: string | null
          description: string | null
          entry_type: string
          id: string
        }
        Insert: {
          amount: number
          collector_id?: string | null
          created_at?: string | null
          description?: string | null
          entry_type: string
          id?: string
        }
        Update: {
          amount?: number
          collector_id?: string | null
          created_at?: string | null
          description?: string | null
          entry_type?: string
          id?: string
        }
        Relationships: []
      }
      client_addresses: {
        Row: {
          address: string
          address_type: string | null
          city: string | null
          client_id: string | null
          created_at: string | null
          id: string
          is_primary: boolean | null
          latitude: number | null
          longitude: number | null
          neighborhood: string | null
        }
        Insert: {
          address: string
          address_type?: string | null
          city?: string | null
          client_id?: string | null
          created_at?: string | null
          id?: string
          is_primary?: boolean | null
          latitude?: number | null
          longitude?: number | null
          neighborhood?: string | null
        }
        Update: {
          address?: string
          address_type?: string | null
          city?: string | null
          client_id?: string | null
          created_at?: string | null
          id?: string
          is_primary?: boolean | null
          latitude?: number | null
          longitude?: number | null
          neighborhood?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_addresses_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          alias: string | null
          created_at: string | null
          document_id: string
          family_reference_name: string | null
          family_reference_phone: string | null
          full_name: string
          id: string
          notes: string | null
          occupation: string | null
          primary_phone: string
          salary: number | null
          secondary_phone: string | null
          updated_at: string | null
        }
        Insert: {
          alias?: string | null
          created_at?: string | null
          document_id: string
          family_reference_name?: string | null
          family_reference_phone?: string | null
          full_name: string
          id?: string
          notes?: string | null
          occupation?: string | null
          primary_phone: string
          salary?: number | null
          secondary_phone?: string | null
          updated_at?: string | null
        }
        Update: {
          alias?: string | null
          created_at?: string | null
          document_id?: string
          family_reference_name?: string | null
          family_reference_phone?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          occupation?: string | null
          primary_phone?: string
          salary?: number | null
          secondary_phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      daily_cash_closures: {
        Row: {
          actual_final_cash: number | null
          closure_date: string
          collector_id: string
          created_at: string | null
          difference: number | null
          expected_final_cash: number | null
          id: string
          initial_cash: number
          notes: string | null
          total_collected: number | null
          total_disbursed: number | null
          total_expenses: number | null
        }
        Insert: {
          actual_final_cash?: number | null
          closure_date?: string
          collector_id: string
          created_at?: string | null
          difference?: number | null
          expected_final_cash?: number | null
          id?: string
          initial_cash?: number
          notes?: string | null
          total_collected?: number | null
          total_disbursed?: number | null
          total_expenses?: number | null
        }
        Update: {
          actual_final_cash?: number | null
          closure_date?: string
          collector_id?: string
          created_at?: string | null
          difference?: number | null
          expected_final_cash?: number | null
          id?: string
          initial_cash?: number
          notes?: string | null
          total_collected?: number | null
          total_disbursed?: number | null
          total_expenses?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_cash_closures_collector_id_fkey"
            columns: ["collector_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_routes: {
        Row: {
          collector_id: string | null
          id: string
          loan_id: string | null
          notes: string | null
          route_date: string
          status: string | null
          visit_order: number
          visited_at: string | null
        }
        Insert: {
          collector_id?: string | null
          id?: string
          loan_id?: string | null
          notes?: string | null
          route_date?: string
          status?: string | null
          visit_order: number
          visited_at?: string | null
        }
        Update: {
          collector_id?: string | null
          id?: string
          loan_id?: string | null
          notes?: string | null
          route_date?: string
          status?: string | null
          visit_order?: number
          visited_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_routes_collector_id_fkey"
            columns: ["collector_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_routes_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["id"]
          },
        ]
      }
      loans: {
        Row: {
          amount_borrowed: number
          balance_amount: number
          card_number: number | null
          client_id: string
          collection_day_text: string | null
          collector_id: string | null
          created_at: string | null
          credit_alias: string | null
          due_date: string | null
          frequency: Database["public"]["Enums"]["payment_frequency"] | null
          id: string
          installment_amount: number
          installment_count: number
          interest_rate: number | null
          next_collection_date: string | null
          notes: string | null
          route_code: string | null
          start_date: string
          status: Database["public"]["Enums"]["loan_status"] | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          amount_borrowed: number
          balance_amount: number
          card_number?: number | null
          client_id: string
          collection_day_text?: string | null
          collector_id?: string | null
          created_at?: string | null
          credit_alias?: string | null
          due_date?: string | null
          frequency?: Database["public"]["Enums"]["payment_frequency"] | null
          id?: string
          installment_amount: number
          installment_count?: number
          interest_rate?: number | null
          next_collection_date?: string | null
          notes?: string | null
          route_code?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["loan_status"] | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          amount_borrowed?: number
          balance_amount?: number
          card_number?: number | null
          client_id?: string
          collection_day_text?: string | null
          collector_id?: string | null
          created_at?: string | null
          credit_alias?: string | null
          due_date?: string | null
          frequency?: Database["public"]["Enums"]["payment_frequency"] | null
          id?: string
          installment_amount?: number
          installment_count?: number
          interest_rate?: number | null
          next_collection_date?: string | null
          notes?: string | null
          route_code?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["loan_status"] | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loans_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loans_collector_id_fkey"
            columns: ["collector_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_schedule: {
        Row: {
          due_date: string
          expected_amount: number
          id: string
          installment_number: number
          loan_id: string | null
          paid_amount: number | null
          status: Database["public"]["Enums"]["payment_status"] | null
        }
        Insert: {
          due_date: string
          expected_amount: number
          id?: string
          installment_number: number
          loan_id?: string | null
          paid_amount?: number | null
          status?: Database["public"]["Enums"]["payment_status"] | null
        }
        Update: {
          due_date?: string
          expected_amount?: number
          id?: string
          installment_number?: number
          loan_id?: string | null
          paid_amount?: number | null
          status?: Database["public"]["Enums"]["payment_status"] | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_paid: number
          collector_id: string | null
          created_at: string | null
          discount_amount: number | null
          id: string
          installment_number: number | null
          loan_id: string
          notes: string | null
          payment_date: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
        }
        Insert: {
          amount_paid: number
          collector_id?: string | null
          created_at?: string | null
          discount_amount?: number | null
          id?: string
          installment_number?: number | null
          loan_id: string
          notes?: string | null
          payment_date?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
        }
        Update: {
          amount_paid?: number
          collector_id?: string | null
          created_at?: string | null
          discount_amount?: number | null
          id?: string
          installment_number?: number | null
          loan_id?: string
          notes?: string | null
          payment_date?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_collector_id_fkey"
            columns: ["collector_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          full_name: string
          id: string
          is_active: boolean | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          full_name: string
          id: string
          is_active?: boolean | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          full_name?: string
          id?: string
          is_active?: boolean | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      route_expenses: {
        Row: {
          amount: number
          cash_closure_id: string | null
          category: Database["public"]["Enums"]["expense_category"] | null
          collector_id: string | null
          created_at: string | null
          description: string | null
          id: string
        }
        Insert: {
          amount: number
          cash_closure_id?: string | null
          category?: Database["public"]["Enums"]["expense_category"] | null
          collector_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
        }
        Update: {
          amount?: number
          cash_closure_id?: string | null
          category?: Database["public"]["Enums"]["expense_category"] | null
          collector_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "route_expenses_cash_closure_id_fkey"
            columns: ["cash_closure_id"]
            isOneToOne: false
            referencedRelation: "daily_cash_closures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "route_expenses_collector_id_fkey"
            columns: ["collector_id"]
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
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      expense_category:
        | "gasoline"
        | "motorcycle_maint"
        | "payroll"
        | "capital_injection"
        | "rent"
        | "office"
        | "phone"
        | "parking"
        | "other"
      loan_status:
        | "active"
        | "completed"
        | "defaulted"
        | "refinanced"
        | "cancelled"
      payment_frequency: "daily" | "weekly" | "biweekly" | "monthly" | "custom"
      payment_method: "cash" | "transfer" | "other"
      payment_status: "pending" | "paid" | "partial" | "late"
      user_role: "admin" | "collector"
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
      expense_category: [
        "gasoline",
        "motorcycle_maint",
        "payroll",
        "capital_injection",
        "rent",
        "office",
        "phone",
        "parking",
        "other",
      ],
      loan_status: [
        "active",
        "completed",
        "defaulted",
        "refinanced",
        "cancelled",
      ],
      payment_frequency: ["daily", "weekly", "biweekly", "monthly", "custom"],
      payment_method: ["cash", "transfer", "other"],
      payment_status: ["pending", "paid", "partial", "late"],
      user_role: ["admin", "collector"],
    },
  },
} as const
