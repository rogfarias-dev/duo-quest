import { createClient } from "@supabase/supabase-js";
import type { Database } from "../types/database";

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

let pendingSession: ReturnType<typeof openSession> | null = null;

async function openSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user;
  const { data: signIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return signIn.user!;
}

/** Chamadas simultâneas compartilham o mesmo login e não criam duas contas. */
export function ensureSession() {
  pendingSession ??= openSession().finally(() => {
    pendingSession = null;
  });
  return pendingSession;
}
