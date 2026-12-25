// Loads database/jobs.json into Supabase. Run: npm run db:seed:supabase
// Needs NEXT_PUBLIC_SUPABASE_URL and a service role key in the environment.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
  console.error('The service role key is in your Supabase dashboard under Project Settings → API.');
  process.exit(1);
}

const jobs = JSON.parse(fs.readFileSync(path.join(root, 'database', 'jobs.json'), 'utf8'));
const rows = jobs.map((job) => ({
  ...job,
  featured: Boolean(job.featured),
  is_demo: Boolean(job.is_demo),
}));

const supabase = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await supabase.from('jobs').upsert(rows, { onConflict: 'id' }).select('id');

if (error) {
  console.error('Seeding failed:', error.message);
  process.exit(1);
}

console.log(`Seeded ${data.length} jobs into ${url}`);
