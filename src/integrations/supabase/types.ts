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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      assignments: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          id: string
          lesson_key: string | null
          link: string | null
          status: string
          title: string
          user_id: string
        }
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          id?: string
          lesson_key?: string | null
          link?: string | null
          status?: string
          title: string
          user_id: string
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          id?: string
          lesson_key?: string | null
          link?: string | null
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      batches: {
        Row: {
          course_id: string
          created_at: string
          end_date: string | null
          id: string
          name: string
          notes: string | null
          seats: number
          start_date: string | null
          status: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          notes?: string | null
          seats?: number
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          notes?: string | null
          seats?: number
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "batches_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      company_hirings: {
        Row: {
          apply_url: string | null
          created_at: string
          department: string | null
          description: string | null
          id: string
          is_active: boolean
          job_type: string | null
          location: string | null
          position: string
          requirements: string | null
          salary_range: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          apply_url?: string | null
          created_at?: string
          department?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          job_type?: string | null
          location?: string | null
          position: string
          requirements?: string | null
          salary_range?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          apply_url?: string | null
          created_at?: string
          department?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          job_type?: string | null
          location?: string | null
          position?: string
          requirements?: string | null
          salary_range?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string
          read: boolean
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone: string
          read?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string
          read?: boolean
        }
        Relationships: []
      }
      course_modules: {
        Row: {
          batch_id: string | null
          course_id: string
          created_at: string
          description: string | null
          id: string
          module_number: number
          sort_order: number
          title: string
          updated_at: string
          week_number: number
        }
        Insert: {
          batch_id?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          module_number?: number
          sort_order?: number
          title: string
          updated_at?: string
          week_number?: number
        }
        Update: {
          batch_id?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          module_number?: number
          sort_order?: number
          title?: string
          updated_at?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      course_weeks: {
        Row: {
          course_id: string
          created_at: string
          id: string
          modules: Json
          sort_order: number
          title: string
          updated_at: string
          week_number: number
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          modules?: Json
          sort_order?: number
          title: string
          updated_at?: string
          week_number?: number
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          modules?: Json
          sort_order?: number
          title?: string
          updated_at?: string
          week_number?: number
        }
        Relationships: []
      }
      courses: {
        Row: {
          cover_image: string
          created_at: string
          demo_classes: Json
          duration: string
          features: Json
          full_desc: string
          gradient: string
          icon: string
          id: string
          instructors: Json
          is_free: boolean
          price: string
          price_amount: number
          published: boolean
          rating: number
          semesters: Json
          short_desc: string
          sort_order: number
          students: string
          tag: string
          title: string
          updated_at: string
        }
        Insert: {
          cover_image?: string
          created_at?: string
          demo_classes?: Json
          duration?: string
          features?: Json
          full_desc?: string
          gradient?: string
          icon?: string
          id: string
          instructors?: Json
          is_free?: boolean
          price?: string
          price_amount?: number
          published?: boolean
          rating?: number
          semesters?: Json
          short_desc?: string
          sort_order?: number
          students?: string
          tag?: string
          title: string
          updated_at?: string
        }
        Update: {
          cover_image?: string
          created_at?: string
          demo_classes?: Json
          duration?: string
          features?: Json
          full_desc?: string
          gradient?: string
          icon?: string
          id?: string
          instructors?: Json
          is_free?: boolean
          price?: string
          price_amount?: number
          published?: boolean
          rating?: number
          semesters?: Json
          short_desc?: string
          sort_order?: number
          students?: string
          tag?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          amount: number | null
          batch_id: string | null
          course_id: string
          created_at: string
          id: string
          payment_method: string | null
          status: string
          transaction_id: string | null
          updated_at: string
          user_email: string | null
          user_id: string
        }
        Insert: {
          amount?: number | null
          batch_id?: string | null
          course_id: string
          created_at?: string
          id?: string
          payment_method?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_email?: string | null
          user_id: string
        }
        Update: {
          amount?: number | null
          batch_id?: string | null
          course_id?: string
          created_at?: string
          id?: string
          payment_method?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_email?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          question: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      instructors: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          id: string
          is_ceo: boolean
          name: string
          published: boolean
          role: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_ceo?: boolean
          name: string
          published?: boolean
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_ceo?: boolean
          name?: string
          published?: boolean
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      internships: {
        Row: {
          apply_url: string | null
          company: string | null
          created_at: string
          description: string | null
          duration: string | null
          id: string
          is_active: boolean
          requirements: string | null
          sort_order: number
          stipend: string | null
          title: string
          updated_at: string
        }
        Insert: {
          apply_url?: string | null
          company?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean
          requirements?: string | null
          sort_order?: number
          stipend?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          apply_url?: string | null
          company?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean
          requirements?: string | null
          sort_order?: number
          stipend?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      job_placements: {
        Row: {
          batch: string | null
          company: string
          created_at: string
          id: string
          is_active: boolean
          linkedin_url: string | null
          location: string | null
          photo_url: string | null
          role: string
          sort_order: number
          student_name: string
          updated_at: string
        }
        Insert: {
          batch?: string | null
          company: string
          created_at?: string
          id?: string
          is_active?: boolean
          linkedin_url?: string | null
          location?: string | null
          photo_url?: string | null
          role: string
          sort_order?: number
          student_name: string
          updated_at?: string
        }
        Update: {
          batch?: string | null
          company?: string
          created_at?: string
          id?: string
          is_active?: boolean
          linkedin_url?: string | null
          location?: string | null
          photo_url?: string | null
          role?: string
          sort_order?: number
          student_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      lesson_assignments: {
        Row: {
          content: string
          created_at: string
          feedback: string
          id: string
          lesson_id: string
          link: string
          marks: number | null
          max_marks: number
          recheck_requested: boolean
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: string
          created_at?: string
          feedback?: string
          id?: string
          lesson_id: string
          link?: string
          marks?: number | null
          max_marks?: number
          recheck_requested?: boolean
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          feedback?: string
          id?: string
          lesson_id?: string
          link?: string
          marks?: number | null
          max_marks?: number
          recheck_requested?: boolean
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_assignments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "module_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed: boolean
          course_id: string
          created_at: string
          id: string
          lesson_key: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          course_id: string
          created_at?: string
          id?: string
          lesson_key: string
          user_id: string
        }
        Update: {
          completed?: boolean
          course_id?: string
          created_at?: string
          id?: string
          lesson_key?: string
          user_id?: string
        }
        Relationships: []
      }
      module_lessons: {
        Row: {
          created_at: string
          duration: string | null
          id: string
          lesson_type: string
          module_id: string
          quiz_questions: Json | null
          sort_order: number
          text_content: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          created_at?: string
          duration?: string | null
          id?: string
          lesson_type?: string
          module_id: string
          quiz_questions?: Json | null
          sort_order?: number
          text_content?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          duration?: string | null
          id?: string
          lesson_type?: string
          module_id?: string
          quiz_questions?: Json | null
          sort_order?: number
          text_content?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "module_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          link: string
          read: boolean
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          link?: string
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          link?: string
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: Json
          created_at: string
          id: string
          lesson_id: string
          score: number
          total: number
          user_id: string
        }
        Insert: {
          answers?: Json
          created_at?: string
          id?: string
          lesson_id: string
          score?: number
          total?: number
          user_id: string
        }
        Update: {
          answers?: Json
          created_at?: string
          id?: string
          lesson_id?: string
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "module_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_steps: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          level: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          icon?: string
          id?: string
          level: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          level?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_features: {
        Row: {
          color: string
          created_at: string
          description: string
          icon: string
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          color?: string
          created_at?: string
          description: string
          icon?: string
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_pages: {
        Row: {
          content: string
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string
          company_name: string
          counselling_phone: string
          email: string
          helpline: string
          hero_badge: string
          hero_badge_status: string
          hero_banner_enabled: boolean
          hero_video_url: string
          id: string
          next_batch_end: string
          next_batch_start: string
          phone: string
          stat1_label: string
          stat1_value: string
          stat2_label: string
          stat2_value: string
          stat3_label: string
          stat3_value: string
          tagline: string
          trade_license: string
          updated_at: string
        }
        Insert: {
          address?: string
          company_name?: string
          counselling_phone?: string
          email?: string
          helpline?: string
          hero_badge?: string
          hero_badge_status?: string
          hero_banner_enabled?: boolean
          hero_video_url?: string
          id?: string
          next_batch_end?: string
          next_batch_start?: string
          phone?: string
          stat1_label?: string
          stat1_value?: string
          stat2_label?: string
          stat2_value?: string
          stat3_label?: string
          stat3_value?: string
          tagline?: string
          trade_license?: string
          updated_at?: string
        }
        Update: {
          address?: string
          company_name?: string
          counselling_phone?: string
          email?: string
          helpline?: string
          hero_badge?: string
          hero_badge_status?: string
          hero_banner_enabled?: boolean
          hero_video_url?: string
          id?: string
          next_batch_end?: string
          next_batch_start?: string
          phone?: string
          stat1_label?: string
          stat1_value?: string
          stat2_label?: string
          stat2_value?: string
          stat3_label?: string
          stat3_value?: string
          tagline?: string
          trade_license?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_links: {
        Row: {
          created_at: string
          id: string
          platform: string
          sort_order: number
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          platform: string
          sort_order?: number
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      support_sessions: {
        Row: {
          created_at: string
          day: string
          id: string
          slots: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          day: string
          id?: string
          slots?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          day?: string
          id?: string
          slots?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          created_at: string
          id: string
          initials: string
          name: string
          quote: string
          rating: number | null
          role: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          initials?: string
          name: string
          quote: string
          rating?: number | null
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          initials?: string
          name?: string
          quote?: string
          rating?: number | null
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      list_admins: {
        Args: never
        Returns: {
          created_at: string
          email: string
          user_id: string
        }[]
      }
      promote_admin_by_email: { Args: { _email: string }; Returns: string }
      revoke_admin_by_email: { Args: { _email: string }; Returns: string }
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
