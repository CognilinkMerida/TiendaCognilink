import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabaseConfigError = !supabaseUrl
  ? 'Falta VITE_SUPABASE_URL.'
  : !supabaseKey
    ? 'Configura VITE_SUPABASE_PUBLISHABLE_KEY con la clave pública publishable del proyecto.'
    : supabaseKey.startsWith('sb_secret_')
      ? 'La clave configurada es secreta. Usa VITE_SUPABASE_PUBLISHABLE_KEY; las claves secretas no se pueden usar en el navegador.'
      : null;

export const supabase = isSupabaseConfigured && !supabaseKey!.startsWith('sb_secret_')
  ? createClient(supabaseUrl!, supabaseKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
