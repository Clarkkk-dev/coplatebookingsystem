import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://yqkjkjlggqlplcmbazms.supabase.co"
const supabaseAnonKey = "sb_publishable_nVdaL9xZtOJZziVq3TpOQg_0pV3BP5_"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

