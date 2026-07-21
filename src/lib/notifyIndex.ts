import { supabase } from "@/integrations/supabase/client";

// Fire-and-forget IndexNow notification. Never throws.
export function notifyIndex(payload: {
  product_id?: string;
  seller_id?: string;
  category_id?: string;
  page_id?: string;
  urls?: string[];
}) {
  try {
    supabase.functions.invoke("notify-indexnow", { body: payload }).catch(() => {});
  } catch {
    /* noop */
  }
}
