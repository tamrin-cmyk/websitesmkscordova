import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SUPABASE_URL = 'sb_publishable_7EMCrqw54PWkavv3GBJGZg_Y0cjzKWG';
export const SUPABASE_ANON_KEY = 'sb_secret_CdGKeHCooLNYZ6_6Vn8udg_lpInli8u';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
