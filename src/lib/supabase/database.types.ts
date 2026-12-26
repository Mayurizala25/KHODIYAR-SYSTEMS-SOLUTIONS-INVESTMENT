export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "customer" | "admin";
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";
export type PaymentMethod = "cod" | "upi_qr";
export type OrderStatus =
  | "confirmed_cod"
  | "payment_verification_pending"
  | "paid_upi_qr"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          image: string;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          image: string;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          image?: string;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          sku: string;
          name: string;
          slug: string;
          category_id: string | null;
          brand: string;
          price: number;
          mrp: number;
          discount_percent: number;
          image: string;
          short_specs: string | null;
          description: string;
          warranty: string;
          specifications: Json;
          is_featured: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sku: string;
          name: string;
          slug: string;
          category_id: string | null;
          brand: string;
          price: number;
          mrp: number;
          discount_percent?: number;
          image: string;
          short_specs?: string | null;
          description: string;
          warranty: string;
          specifications?: Json;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sku?: string;
          name?: string;
          slug?: string;
          category_id?: string | null;
          brand?: string;
          price?: number;
          mrp?: number;
          discount_percent?: number;
          image?: string;
          short_specs?: string | null;
          description?: string;
          warranty?: string;
          specifications?: Json;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      inventory: {
        Row: {
          id: string;
          product_id: string;
          stock_quantity: number;
          low_stock_threshold: number;
          stock_status: StockStatus;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          stock_quantity?: number;
          low_stock_threshold?: number;
          stock_status?: StockStatus;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          stock_quantity?: number;
          low_stock_threshold?: number;
          stock_status?: StockStatus;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: true;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          mobile: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          mobile?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          full_name?: string | null;
          mobile?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      customers: {
        Row: {
          id: string;
          user_id: string | null;
          full_name: string;
          mobile: string;
          email: string;
          default_address: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          full_name: string;
          mobile: string;
          email: string;
          default_address: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          full_name?: string;
          mobile?: string;
          email?: string;
          default_address?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          customer_id: string | null;
          customer_name: string;
          customer_mobile: string;
          customer_email: string;
          delivery_address: string;
          payment_method: PaymentMethod;
          base_amount: number;
          gst_rate_percent: number;
          gst_amount: number;
          final_payable_amount: number;
          status: OrderStatus;
          utr_reference: string | null;
          razorpay_qr_code_id: string | null;
          razorpay_payment_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          customer_id?: string | null;
          customer_name: string;
          customer_mobile: string;
          customer_email: string;
          delivery_address: string;
          payment_method: PaymentMethod;
          base_amount: number;
          gst_rate_percent?: number;
          gst_amount: number;
          final_payable_amount: number;
          status: OrderStatus;
          utr_reference?: string | null;
          razorpay_qr_code_id?: string | null;
          razorpay_payment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          user_id?: string | null;
          customer_id?: string | null;
          customer_name?: string;
          customer_mobile?: string;
          customer_email?: string;
          delivery_address?: string;
          payment_method?: PaymentMethod;
          base_amount?: number;
          gst_rate_percent?: number;
          gst_amount?: number;
          final_payable_amount?: number;
          status?: OrderStatus;
          utr_reference?: string | null;
          razorpay_qr_code_id?: string | null;
          razorpay_payment_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_sku: string;
          product_name: string;
          product_slug: string;
          product_image: string;
          unit_price: number;
          quantity: number;
          line_total: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_sku: string;
          product_name: string;
          product_slug: string;
          product_image: string;
          unit_price: number;
          quantity: number;
          line_total: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          product_sku?: string;
          product_name?: string;
          product_slug?: string;
          product_image?: string;
          unit_price?: number;
          quantity?: number;
          line_total?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      store_settings: {
        Row: {
          id: string;
          gst_rate_percent: number;
          is_price_inclusive: boolean;
          business_name: string;
          business_tagline: string;
          business_description: string;
          primary_phones: Json;
          support_phones: Json;
          whatsapp_number: string;
          email: string;
          address: string;
          facebook_url: string;
          instagram_url: string;
          business_hours: string;
          investment_contact_person: string;
          investment_whatsapp_display: string;
          investment_whatsapp_url: string;
          angel_one_url: string;
          homepage_content: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          gst_rate_percent?: number;
          is_price_inclusive?: boolean;
          business_name?: string;
          business_tagline?: string;
          business_description?: string;
          primary_phones?: Json;
          support_phones?: Json;
          whatsapp_number?: string;
          email?: string;
          address?: string;
          facebook_url?: string;
          instagram_url?: string;
          business_hours?: string;
          investment_contact_person?: string;
          investment_whatsapp_display?: string;
          investment_whatsapp_url?: string;
          angel_one_url?: string;
          homepage_content?: Json;
          updated_at?: string;
        };
        Update: {
          id?: string;
          gst_rate_percent?: number;
          is_price_inclusive?: boolean;
          business_name?: string;
          business_tagline?: string;
          business_description?: string;
          primary_phones?: Json;
          support_phones?: Json;
          whatsapp_number?: string;
          email?: string;
          address?: string;
          facebook_url?: string;
          instagram_url?: string;
          business_hours?: string;
          investment_contact_person?: string;
          investment_whatsapp_display?: string;
          investment_whatsapp_url?: string;
          angel_one_url?: string;
          homepage_content?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      create_cod_order: {
        Args: {
          p_idempotency_key: string;
          p_user_id: string | null;
          p_customer: Json;
          p_items: Json;
        };
        Returns: Json;
      };
      create_manual_upi_order: {
        Args: {
          p_idempotency_key: string;
          p_user_id: string | null;
          p_customer: Json;
          p_items: Json;
          p_utr_reference: string;
        };
        Returns: Json;
      };
      admin_update_order_status: {
        Args: {
          p_order_id: string;
          p_new_status: string;
        };
        Returns: Json;
      };
      admin_delete_category: {
        Args: {
          p_category_id: string;
          p_reassignment_category_id: string | null;
        };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
