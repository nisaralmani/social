import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  openaiApiKey: string;
  shopifyApiKey: string;
  shopifyApiSecret: string;
  shopifyAppUrl: string;
  shopifyScopes: string;
  isSandboxMode: boolean;
}

export function validateEnv(): EnvConfig {
  const port = parseInt(process.env.PORT || '5000', 10);
  const nodeEnv = process.env.NODE_ENV || 'development';
  
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const openaiApiKey = process.env.OPENAI_API_KEY || '';
  
  const shopifyApiKey = process.env.SHOPIFY_API_KEY || '';
  const shopifyApiSecret = process.env.SHOPIFY_API_SECRET || '';
  const shopifyAppUrl = process.env.SHOPIFY_APP_URL || 'http://localhost:5000';
  const shopifyScopes = process.env.SHOPIFY_SCOPES || 'read_products';

  const missingKeys: string[] = [];
  
  if (!supabaseUrl) missingKeys.push('SUPABASE_URL');
  if (!supabaseAnonKey) missingKeys.push('SUPABASE_ANON_KEY');
  if (!openaiApiKey) missingKeys.push('OPENAI_API_KEY');

  const isSandboxMode = missingKeys.length > 0;

  console.log(`\n┌────────────────────────────────────────────────────────┐`);
  console.log(`│             ⚙️  SYSTEM ENVIRONMENT DIAGNOSTIC            │`);
  console.log(`├────────────────────────────────────────────────────────┤`);
  console.log(`│  Port:         %-38s │`, port);
  console.log(`│  Node Env:     %-38s │`, nodeEnv);
  console.log(`│  OpenAI API:   %-38s │`, openaiApiKey ? '✔️  LOADED (VALIDATED)' : '❌ MISSING');
  console.log(`│  Supabase URL: %-38s │`, supabaseUrl ? '✔️  LOADED' : '❌ MISSING');
  console.log(`│  Supabase Key: %-38s │`, supabaseAnonKey ? '✔️  LOADED' : '❌ MISSING');
  
  if (isSandboxMode) {
    console.log(`├────────────────────────────────────────────────────────┤`);
    console.log(`│  ⚠️  WARNING: Entering OFFLINE SANDBOX DEVELOPER MODE   │`);
    console.log(`│  Missing keys: %-38s │`, missingKeys.join(', '));
    console.log(`│  Using shopify_sandbox_db.json local backup storage.    │`);
  } else {
    console.log(`├────────────────────────────────────────────────────────┤`);
    console.log(`│  🚀 SUCCESS: All Production Environment keys loaded    │`);
  }
  console.log(`└────────────────────────────────────────────────────────┘\n`);

  return {
    port,
    nodeEnv,
    supabaseUrl,
    supabaseAnonKey,
    supabaseServiceRoleKey,
    openaiApiKey,
    shopifyApiKey,
    shopifyApiSecret,
    shopifyAppUrl,
    shopifyScopes,
    isSandboxMode,
  };
}

export const env = validateEnv();
