import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type OrderStatus = "queued" | "in_progress" | "completed";

export interface DbOrder {
  id: string;
  created_at: string;
  status: OrderStatus;
  channel: string;
  total_cents: number;
  receipt_text: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface DbOrderItem {
  id: string;
  order_id: string;
  name: string;
  size: string | null;
  temp: string | null;
  milk: string | null;
  ice: string | null;
  sweetness: string | null;
  shots: number | null;
  syrup: Record<string, number> | null;
  extras: string[] | null;
  price_cents: number;
}
