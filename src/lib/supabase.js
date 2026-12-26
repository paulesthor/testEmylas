import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;

export const supabase = createClient(
    url || 'https://placeholder.supabase.co',
    import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder',
    // Session distincte de celle de l'admin Gesta, qui utilise le même projet.
    { auth: { storageKey: 'emylas-auth' } }
);

export const BUCKET = 'emylas';
