import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim();

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseSecretKey);

export const supabaseAdmin = hasSupabaseConfig
  ? createClient(supabaseUrl, supabaseSecretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function isMissingTableError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

export async function checkSupabaseHealth() {
  if (!supabaseAdmin) {
    return { configured: false, connected: false, tablesInitialized: false, message: 'Missing SUPABASE_URL or SUPABASE_SECRET_KEY' };
  }

  try {
    const { error } = await supabaseAdmin.from('train_route_cache').select('id').limit(1);
    if (!error) {
      return { configured: true, connected: true, tablesInitialized: true };
    }
    if (isMissingTableError(error)) {
      return {
        configured: true,
        connected: true,
        tablesInitialized: false,
        message: 'Connected to Supabase, run supabase/schema.sql to initialize tables',
      };
    }
    return {
      configured: true,
      connected: false,
      tablesInitialized: false,
      message: error.message || 'Supabase query failed',
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      tablesInitialized: false,
      message: err instanceof Error ? err.message : 'Supabase connection error',
    };
  }
}
