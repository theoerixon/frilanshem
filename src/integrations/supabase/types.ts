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
      assignments: {
        Row: {
          accepted_at: string | null
          assigned_freelancer_id: string | null
          budget_range: string | null
          city: string | null
          company_name: string
          confirmation_sent_at: string | null
          confirmation_token: string | null
          confirmed_at: string | null
          contact_email: string
          contact_person: string | null
          contact_phone: string | null
          county: string | null
          created_at: string
          customer_approved_at: string | null
          customer_declined_at: string | null
          deadline: string | null
          declined_at: string | null
          description: string
          expires_at: string | null
          id: string
          invoice_reference: string | null
          ip_transfer: boolean
          is_custom_category: boolean
          municipality: string | null
          org_number: string | null
          requester_type: string | null
          required_category: string
          status: Database["public"]["Enums"]["assignment_status"]
          timeline: string | null
          title: string
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          assigned_freelancer_id?: string | null
          budget_range?: string | null
          city?: string | null
          company_name: string
          confirmation_sent_at?: string | null
          confirmation_token?: string | null
          confirmed_at?: string | null
          contact_email: string
          contact_person?: string | null
          contact_phone?: string | null
          county?: string | null
          created_at?: string
          customer_approved_at?: string | null
          customer_declined_at?: string | null
          deadline?: string | null
          declined_at?: string | null
          description: string
          expires_at?: string | null
          id?: string
          invoice_reference?: string | null
          ip_transfer?: boolean
          is_custom_category?: boolean
          municipality?: string | null
          org_number?: string | null
          requester_type?: string | null
          required_category: string
          status?: Database["public"]["Enums"]["assignment_status"]
          timeline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          assigned_freelancer_id?: string | null
          budget_range?: string | null
          city?: string | null
          company_name?: string
          confirmation_sent_at?: string | null
          confirmation_token?: string | null
          confirmed_at?: string | null
          contact_email?: string
          contact_person?: string | null
          contact_phone?: string | null
          county?: string | null
          created_at?: string
          customer_approved_at?: string | null
          customer_declined_at?: string | null
          deadline?: string | null
          declined_at?: string | null
          description?: string
          expires_at?: string | null
          id?: string
          invoice_reference?: string | null
          ip_transfer?: boolean
          is_custom_category?: boolean
          municipality?: string | null
          org_number?: string | null
          requester_type?: string | null
          required_category?: string
          status?: Database["public"]["Enums"]["assignment_status"]
          timeline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_assigned_freelancer_id_fkey"
            columns: ["assigned_freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      binding_agreements: {
        Row: {
          conversation_id: string
          created_at: string
          customer_agreed_at: string | null
          customer_signature: string | null
          final_amount: number
          freelancer_agreed_at: string | null
          freelancer_signature: string | null
          id: string
          status: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          customer_agreed_at?: string | null
          customer_signature?: string | null
          final_amount: number
          freelancer_agreed_at?: string | null
          freelancer_signature?: string | null
          id?: string
          status?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          customer_agreed_at?: string | null
          customer_signature?: string | null
          final_amount?: number
          freelancer_agreed_at?: string | null
          freelancer_signature?: string | null
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "binding_agreements_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      community_messages: {
        Row: {
          content: string
          created_at: string
          freelancer_id: string
          id: string
        }
        Insert: {
          content: string
          created_at?: string
          freelancer_id: string
          id?: string
        }
        Update: {
          content?: string
          created_at?: string
          freelancer_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          subject?: string
        }
        Relationships: []
      }
      conversation_messages: {
        Row: {
          attachment_name: string | null
          attachment_type: string | null
          attachment_url: string | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          sender_name: string
          sender_type: string
        }
        Insert: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_name: string
          sender_type: string
        }
        Update: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_name?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          assignment_id: string
          created_at: string
          customer_email: string
          customer_name: string
          freelancer_id: string
          id: string
          status: string
          unique_code: string
          updated_at: string
        }
        Insert: {
          assignment_id: string
          created_at?: string
          customer_email: string
          customer_name: string
          freelancer_id: string
          id?: string
          status?: string
          unique_code: string
          updated_at?: string
        }
        Update: {
          assignment_id?: string
          created_at?: string
          customer_email?: string
          customer_name?: string
          freelancer_id?: string
          id?: string
          status?: string
          unique_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_email_verifications: {
        Row: {
          code: string
          created_at: string
          email: string
          expires_at: string
          id: string
          type: string
          used: boolean
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          type?: string
          used?: boolean
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          type?: string
          used?: boolean
          user_id?: string
        }
        Relationships: []
      }
      customer_email_verifications: {
        Row: {
          email: string
          expires_at: string
          id: string
          otp_hash: string
          session_expires_at: string | null
          session_hash: string | null
          verified_at: string | null
        }
        Insert: {
          email: string
          expires_at: string
          id?: string
          otp_hash: string
          session_expires_at?: string | null
          session_hash?: string | null
          verified_at?: string | null
        }
        Update: {
          email?: string
          expires_at?: string
          id?: string
          otp_hash?: string
          session_expires_at?: string | null
          session_hash?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      customer_request_conversations: {
        Row: {
          created_at: string
          customer_email: string
          customer_name: string
          id: string
          request_id: string
          status: string
          unique_code: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_email: string
          customer_name: string
          id?: string
          request_id: string
          status?: string
          unique_code: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_email?: string
          customer_name?: string
          id?: string
          request_id?: string
          status?: string
          unique_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_request_conversations_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "freelancer_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      email_reminders: {
        Row: {
          id: string
          reminder_type: string
          sent_at: string
          user_id: string
        }
        Insert: {
          id?: string
          reminder_type: string
          sent_at?: string
          user_id: string
        }
        Update: {
          id?: string
          reminder_type?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      freelancer_categories: {
        Row: {
          category: string
          created_at: string
          freelancer_id: string
          id: string
          is_verified: boolean
          verified_at: string | null
        }
        Insert: {
          category: string
          created_at?: string
          freelancer_id: string
          id?: string
          is_verified?: boolean
          verified_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          freelancer_id?: string
          id?: string
          is_verified?: boolean
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "freelancer_categories_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      freelancer_notification_preferences: {
        Row: {
          category: string | null
          city: string | null
          county: string | null
          created_at: string
          freelancer_id: string
          id: string
          municipality: string | null
          notify_email: boolean
          notify_sms: boolean
          updated_at: string
        }
        Insert: {
          category?: string | null
          city?: string | null
          county?: string | null
          created_at?: string
          freelancer_id: string
          id?: string
          municipality?: string | null
          notify_email?: boolean
          notify_sms?: boolean
          updated_at?: string
        }
        Update: {
          category?: string | null
          city?: string | null
          county?: string | null
          created_at?: string
          freelancer_id?: string
          id?: string
          municipality?: string | null
          notify_email?: boolean
          notify_sms?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "freelancer_notification_preferences_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      freelancer_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          cv_file_name: string | null
          cv_url: string | null
          email: string
          full_name: string
          id: string
          is_verified: boolean
          phone: string | null
          unsubscribed_from_reminders: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          cv_file_name?: string | null
          cv_url?: string | null
          email: string
          full_name: string
          id?: string
          is_verified?: boolean
          phone?: string | null
          unsubscribed_from_reminders?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          cv_file_name?: string | null
          cv_url?: string | null
          email?: string
          full_name?: string
          id?: string
          is_verified?: boolean
          phone?: string | null
          unsubscribed_from_reminders?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      freelancer_requests: {
        Row: {
          budget: string
          category: string
          city: string | null
          company: string | null
          confirmation_receipt_hash: string | null
          contact_person: string | null
          county: string | null
          created_at: string
          description: string
          email: string
          id: string
          invoice_reference: string | null
          ip_transfer: boolean
          municipality: string | null
          name: string
          org_number: string | null
          personnummer: string
          phone: string
          requester_type: string | null
          status: string
          timeline: string
          title: string
          updated_at: string
        }
        Insert: {
          budget: string
          category: string
          city?: string | null
          company?: string | null
          confirmation_receipt_hash?: string | null
          contact_person?: string | null
          county?: string | null
          created_at?: string
          description: string
          email: string
          id?: string
          invoice_reference?: string | null
          ip_transfer?: boolean
          municipality?: string | null
          name: string
          org_number?: string | null
          personnummer: string
          phone: string
          requester_type?: string | null
          status?: string
          timeline: string
          title: string
          updated_at?: string
        }
        Update: {
          budget?: string
          category?: string
          city?: string | null
          company?: string | null
          confirmation_receipt_hash?: string | null
          contact_person?: string | null
          county?: string | null
          created_at?: string
          description?: string
          email?: string
          id?: string
          invoice_reference?: string | null
          ip_transfer?: boolean
          municipality?: string | null
          name?: string
          org_number?: string | null
          personnummer?: string
          phone?: string
          requester_type?: string | null
          status?: string
          timeline?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      freelancer_reviews: {
        Row: {
          conversation_id: string
          created_at: string
          customer_email: string
          customer_name: string
          freelancer_id: string
          freelancer_responded_at: string | null
          freelancer_response: string | null
          id: string
          rating: number
          review_text: string | null
        }
        Insert: {
          conversation_id: string
          created_at?: string
          customer_email: string
          customer_name: string
          freelancer_id: string
          freelancer_responded_at?: string | null
          freelancer_response?: string | null
          id?: string
          rating: number
          review_text?: string | null
        }
        Update: {
          conversation_id?: string
          created_at?: string
          customer_email?: string
          customer_name?: string
          freelancer_id?: string
          freelancer_responded_at?: string | null
          freelancer_response?: string | null
          id?: string
          rating?: number
          review_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "freelancer_reviews_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: true
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freelancer_reviews_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      freelancer_subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          freelancer_id: string
          id: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          freelancer_id: string
          id?: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          freelancer_id?: string
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "freelancer_subscriptions_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: true
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_secrets: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      monthly_assignment_usage: {
        Row: {
          accepted_count: number
          created_at: string
          freelancer_id: string
          id: string
          month_year: string
          updated_at: string
        }
        Insert: {
          accepted_count?: number
          created_at?: string
          freelancer_id: string
          id?: string
          month_year: string
          updated_at?: string
        }
        Update: {
          accepted_count?: number
          created_at?: string
          freelancer_id?: string
          id?: string
          month_year?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "monthly_assignment_usage_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          agreement_id: string
          conversation_id: string
          created_at: string
          currency: string
          customer_email: string
          customer_name: string
          dispute_id: string | null
          dispute_reason: string | null
          dispute_status: string | null
          freelancer_id: string
          gross_amount: number
          id: string
          net_amount: number
          paid_at: string | null
          platform_fee: number
          refund_reason: string | null
          refunded_amount: number | null
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        Insert: {
          agreement_id: string
          conversation_id: string
          created_at?: string
          currency?: string
          customer_email: string
          customer_name: string
          dispute_id?: string | null
          dispute_reason?: string | null
          dispute_status?: string | null
          freelancer_id: string
          gross_amount: number
          id?: string
          net_amount: number
          paid_at?: string | null
          platform_fee: number
          refund_reason?: string | null
          refunded_amount?: number | null
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id?: string | null
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          agreement_id?: string
          conversation_id?: string
          created_at?: string
          currency?: string
          customer_email?: string
          customer_name?: string
          dispute_id?: string | null
          dispute_reason?: string | null
          dispute_status?: string | null
          freelancer_id?: string
          gross_amount?: number
          id?: string
          net_amount?: number
          paid_at?: string | null
          platform_fee?: number
          refund_reason?: string | null
          refunded_amount?: number | null
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id?: string | null
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "binding_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_requests: {
        Row: {
          attempt_count: number
          confirmed_at: string | null
          created_at: string
          error_message: string | null
          external_reference: string | null
          id: string
          max_attempts: number
          next_retry_at: string | null
          payment_id: string
          request_payload: Json
          response_payload: Json | null
          sent_at: string | null
          status: Database["public"]["Enums"]["payout_request_status"]
          updated_at: string
        }
        Insert: {
          attempt_count?: number
          confirmed_at?: string | null
          created_at?: string
          error_message?: string | null
          external_reference?: string | null
          id?: string
          max_attempts?: number
          next_retry_at?: string | null
          payment_id: string
          request_payload: Json
          response_payload?: Json | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["payout_request_status"]
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          confirmed_at?: string | null
          created_at?: string
          error_message?: string | null
          external_reference?: string | null
          id?: string
          max_attempts?: number
          next_retry_at?: string | null
          payment_id?: string
          request_payload?: Json
          response_payload?: Json | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["payout_request_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_requests_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      portfolio_items: {
        Row: {
          category: Database["public"]["Enums"]["freelancer_category"]
          created_at: string
          description: string | null
          freelancer_id: string
          id: string
          image_url: string | null
          project_url: string | null
          title: string
        }
        Insert: {
          category: Database["public"]["Enums"]["freelancer_category"]
          created_at?: string
          description?: string | null
          freelancer_id: string
          id?: string
          image_url?: string | null
          project_url?: string | null
          title: string
        }
        Update: {
          category?: Database["public"]["Enums"]["freelancer_category"]
          created_at?: string
          description?: string | null
          freelancer_id?: string
          id?: string
          image_url?: string | null
          project_url?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_items_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      price_negotiations: {
        Row: {
          amount: number
          conversation_id: string
          created_at: string
          id: string
          proposed_by: string
          responded_at: string | null
          response_message: string | null
          status: string
        }
        Insert: {
          amount: number
          conversation_id: string
          created_at?: string
          id?: string
          proposed_by: string
          responded_at?: string | null
          response_message?: string | null
          status?: string
        }
        Update: {
          amount?: number
          conversation_id?: string
          created_at?: string
          id?: string
          proposed_by?: string
          responded_at?: string | null
          response_message?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_negotiations_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      signatures: {
        Row: {
          created_at: string
          document_reference: string
          id: string
          ip_address: string | null
          signature_data: string
          signed_at: string
          signer_email: string | null
          signer_name: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          document_reference: string
          id?: string
          ip_address?: string | null
          signature_data: string
          signed_at?: string
          signer_email?: string | null
          signer_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          document_reference?: string
          id?: string
          ip_address?: string | null
          signature_data?: string
          signed_at?: string
          signer_email?: string | null
          signer_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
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
      webhook_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: Database["public"]["Enums"]["webhook_event_type"]
          id: string
          payload: Json
          payment_id: string | null
          processed: boolean
          processed_at: string | null
          stripe_event_id: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: Database["public"]["Enums"]["webhook_event_type"]
          id?: string
          payload: Json
          payment_id?: string | null
          processed?: boolean
          processed_at?: string | null
          stripe_event_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: Database["public"]["Enums"]["webhook_event_type"]
          id?: string
          payload?: Json
          payment_id?: string | null
          processed?: boolean
          processed_at?: string | null
          stripe_event_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_events_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      assignments_public: {
        Row: {
          accepted_at: string | null
          assigned_freelancer_id: string | null
          budget_range: string | null
          city: string | null
          company_name: string | null
          contact_email: string | null
          contact_phone: string | null
          county: string | null
          created_at: string | null
          deadline: string | null
          declined_at: string | null
          description: string | null
          expires_at: string | null
          id: string | null
          is_custom_category: boolean | null
          municipality: string | null
          requester_type: string | null
          required_category: string | null
          status: Database["public"]["Enums"]["assignment_status"] | null
          timeline: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          assigned_freelancer_id?: string | null
          budget_range?: string | null
          city?: string | null
          company_name?: string | null
          contact_email?: never
          contact_phone?: never
          county?: string | null
          created_at?: string | null
          deadline?: string | null
          declined_at?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string | null
          is_custom_category?: boolean | null
          municipality?: string | null
          requester_type?: string | null
          required_category?: string | null
          status?: Database["public"]["Enums"]["assignment_status"] | null
          timeline?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          assigned_freelancer_id?: string | null
          budget_range?: string | null
          city?: string | null
          company_name?: string | null
          contact_email?: never
          contact_phone?: never
          county?: string | null
          created_at?: string | null
          deadline?: string | null
          declined_at?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string | null
          is_custom_category?: boolean | null
          municipality?: string | null
          requester_type?: string | null
          required_category?: string | null
          status?: Database["public"]["Enums"]["assignment_status"] | null
          timeline?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assignments_assigned_freelancer_id_fkey"
            columns: ["assigned_freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      freelancer_reviews_public: {
        Row: {
          conversation_id: string | null
          created_at: string | null
          customer_name: string | null
          freelancer_id: string | null
          freelancer_responded_at: string | null
          freelancer_response: string | null
          id: string | null
          rating: number | null
          review_text: string | null
        }
        Insert: {
          conversation_id?: string | null
          created_at?: string | null
          customer_name?: never
          freelancer_id?: string | null
          freelancer_responded_at?: string | null
          freelancer_response?: string | null
          id?: string | null
          rating?: number | null
          review_text?: string | null
        }
        Update: {
          conversation_id?: string | null
          created_at?: string | null
          customer_name?: never
          freelancer_id?: string | null
          freelancer_responded_at?: string | null
          freelancer_response?: string | null
          id?: string | null
          rating?: number | null
          review_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "freelancer_reviews_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: true
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freelancer_reviews_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_proposal: {
        Args: { p_acceptor_type: string; p_code: string; p_signature?: string }
        Returns: string
      }
      add_message_by_code: {
        Args: {
          p_code: string
          p_content: string
          p_sender_name: string
          p_sender_type: string
        }
        Returns: string
      }
      calculate_platform_fee: {
        Args: { gross_amount: number }
        Returns: number
      }
      can_accept_assignment: {
        Args: { p_freelancer_id: string }
        Returns: boolean
      }
      can_view_assignment_contact: {
        Args: { assignment_id: string }
        Returns: boolean
      }
      can_view_full_assignment: {
        Args: { p_assignment_id: string }
        Returns: boolean
      }
      claim_trial_spot: { Args: never; Returns: boolean }
      claim_trial_spot_for_user: {
        Args: { _user_id: string }
        Returns: boolean
      }
      consume_customer_email_verification: {
        Args: {
          p_email: string
          p_id: string
          p_otp_hash: string
          p_session_hash: string
        }
        Returns: boolean
      }
      create_conversation_for_assignment: {
        Args: {
          p_assignment_id: string
          p_customer_email: string
          p_customer_name: string
          p_freelancer_id: string
        }
        Returns: {
          conversation_id: string
          unique_code: string
        }[]
      }
      create_payment_for_agreement: {
        Args: { p_agreement_id: string; p_stripe_checkout_session_id: string }
        Returns: string
      }
      create_price_proposal: {
        Args: { p_amount: number; p_code: string; p_proposed_by: string }
        Returns: string
      }
      create_request_conversation: {
        Args: {
          p_customer_email: string
          p_customer_name: string
          p_request_id: string
        }
        Returns: {
          conversation_id: string
          unique_code: string
        }[]
      }
      customer_approve_freelancer: { Args: { p_code: string }; Returns: Json }
      customer_decline_freelancer: {
        Args: { p_code: string; p_reason?: string }
        Returns: Json
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      extend_assignment_by_token: { Args: { _token: string }; Returns: Json }
      generate_conversation_code: { Args: never; Returns: string }
      get_conversation_by_code: {
        Args: { p_code: string }
        Returns: {
          assignment_description: string
          assignment_id: string
          assignment_status: string
          assignment_title: string
          created_at: string
          customer_approved: boolean
          customer_email: string
          customer_name: string
          freelancer_avatar: string
          freelancer_id: string
          freelancer_name: string
          id: string
          status: string
        }[]
      }
      get_custom_categories: {
        Args: never
        Returns: {
          category: string
          label: string
          usage_count: number
        }[]
      }
      get_freelancer_rating: {
        Args: { p_freelancer_id: string }
        Returns: {
          average_rating: number
          total_reviews: number
        }[]
      }
      get_messages_by_code: {
        Args: { p_code: string }
        Returns: {
          content: string
          created_at: string
          id: string
          sender_name: string
          sender_type: string
        }[]
      }
      get_my_watch_email_status: {
        Args: { p_limit?: number }
        Returns: {
          created_at: string
          error_message: string
          message_id: string
          status: string
        }[]
      }
      get_negotiation_status: {
        Args: { p_code: string }
        Returns: {
          agreement_id: string
          agreement_status: string
          amount: number
          created_at: string
          customer_agreed: boolean
          final_amount: number
          freelancer_agreed: boolean
          negotiation_id: string
          proposed_by: string
          status: string
        }[]
      }
      get_public_freelancer_portfolio: {
        Args: { p_freelancer_id: string }
        Returns: {
          category: string
          description: string
          id: string
          image_url: string
          project_url: string
          title: string
        }[]
      }
      get_public_freelancers: {
        Args: never
        Returns: {
          avatar_url: string
          bio: string
          categories: string[]
          full_name: string
          id: string
          portfolio_count: number
          rating: number
          review_count: number
        }[]
      }
      get_request_by_code: {
        Args: { p_code: string }
        Returns: {
          assigned_freelancer_id: string
          assignment_id: string
          conversation_code: string
          created_at: string
          customer_email: string
          customer_name: string
          freelancer_avatar: string
          freelancer_name: string
          id: string
          request_budget: string
          request_category: string
          request_description: string
          request_id: string
          request_status: string
          request_timeline: string
          request_title: string
          status: string
        }[]
      }
      get_review_by_code: {
        Args: { p_code: string }
        Returns: {
          created_at: string
          id: string
          rating: number
          review_text: string
        }[]
      }
      has_incomplete_assignment: {
        Args: { p_freelancer_id: string }
        Returns: boolean
      }
      has_incomplete_assignment_excluding: {
        Args: { p_exclude_assignment_id: string; p_freelancer_id: string }
        Returns: boolean
      }
      has_premium_subscription: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_assignment_usage: {
        Args: { p_freelancer_id: string }
        Returns: undefined
      }
      is_verified_for_category: {
        Args: { _category: string; _freelancer_id: string }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      respond_to_review: {
        Args: {
          p_freelancer_id: string
          p_response: string
          p_review_id: string
        }
        Returns: Json
      }
      set_my_categories: {
        Args: { p_categories: string[] }
        Returns: undefined
      }
      submit_freelancer_request: {
        Args: {
          p_budget: string
          p_category: string
          p_city?: string
          p_contact_person?: string
          p_county?: string
          p_description: string
          p_email: string
          p_invoice_reference?: string
          p_ip_transfer?: boolean
          p_municipality?: string
          p_name: string
          p_org_number?: string
          p_phone: string
          p_requester_type?: string
          p_timeline: string
          p_title: string
        }
        Returns: {
          assignment_id: string
          request_id: string
        }[]
      }
      submit_review: {
        Args: { p_code: string; p_rating: number; p_review_text?: string }
        Returns: string
      }
      submit_secure_freelancer_request: {
        Args: {
          p_budget: string
          p_category: string
          p_city?: string
          p_confirmation_receipt_hash: string
          p_contact_person?: string
          p_county?: string
          p_description: string
          p_email: string
          p_invoice_reference?: string
          p_ip_transfer?: boolean
          p_municipality?: string
          p_name: string
          p_org_number?: string
          p_phone: string
          p_requester_type?: string
          p_timeline: string
          p_title: string
        }
        Returns: {
          assignment_id: string
          request_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "freelancer"
      assignment_status:
        | "pending"
        | "accepted"
        | "declined"
        | "completed"
        | "expired"
      freelancer_category:
        | "grafisk_designer"
        | "webbutvecklare"
        | "filmproducent"
        | "projektledare"
        | "marknadsforare"
        | "copywriter"
      payment_status:
        | "created"
        | "pending"
        | "paid"
        | "sent_to_payroll"
        | "paid_out"
        | "refunded"
        | "disputed"
        | "failed"
      payout_request_status:
        | "pending"
        | "sent"
        | "confirmed"
        | "failed"
        | "cancelled"
      subscription_plan: "bas" | "pro" | "premium"
      webhook_event_type:
        | "checkout.session.completed"
        | "payment_intent.succeeded"
        | "payment_intent.payment_failed"
        | "charge.refunded"
        | "charge.dispute.created"
        | "charge.dispute.closed"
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
      app_role: ["admin", "freelancer"],
      assignment_status: [
        "pending",
        "accepted",
        "declined",
        "completed",
        "expired",
      ],
      freelancer_category: [
        "grafisk_designer",
        "webbutvecklare",
        "filmproducent",
        "projektledare",
        "marknadsforare",
        "copywriter",
      ],
      payment_status: [
        "created",
        "pending",
        "paid",
        "sent_to_payroll",
        "paid_out",
        "refunded",
        "disputed",
        "failed",
      ],
      payout_request_status: [
        "pending",
        "sent",
        "confirmed",
        "failed",
        "cancelled",
      ],
      subscription_plan: ["bas", "pro", "premium"],
      webhook_event_type: [
        "checkout.session.completed",
        "payment_intent.succeeded",
        "payment_intent.payment_failed",
        "charge.refunded",
        "charge.dispute.created",
        "charge.dispute.closed",
      ],
    },
  },
} as const
