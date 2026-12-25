import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from '../lib/migrate.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dbPath = process.env.DATABASE_PATH || path.join(root, 'database', 'RAFA Associates.sqlite');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(root, 'database', 'schema.sql'), 'utf8'));
migrate(db);

const jobs = JSON.parse(fs.readFileSync(path.join(root, 'database', 'jobs.json'), 'utf8'));
const upsert = db.prepare(`INSERT INTO jobs
  (id,title,company,company_initials,category,location,workplace,employment_type,salary_min,salary_max,currency,description,requirements,tags,posted_at,featured,is_demo)
  VALUES (@id,@title,@company,@company_initials,@category,@location,@workplace,@employment_type,@salary_min,@salary_max,@currency,@description,@requirements,@tags,@posted_at,@featured,@is_demo)
  ON CONFLICT(id) DO UPDATE SET
    title=excluded.title, company=excluded.company, company_initials=excluded.company_initials,
    category=excluded.category, location=excluded.location, workplace=excluded.workplace,
    employment_type=excluded.employment_type, salary_min=excluded.salary_min, salary_max=excluded.salary_max,
    currency=excluded.currency, description=excluded.description, requirements=excluded.requirements,
    tags=excluded.tags, posted_at=excluded.posted_at, featured=excluded.featured, is_demo=excluded.is_demo`);

try {
  db.exec('BEGIN IMMEDIATE');
  for (const job of jobs) {
    upsert.run({
      ...job,
      featured: job.featured ? 1 : 0,
      is_demo: job.is_demo ? 1 : 0,
      requirements: JSON.stringify(job.requirements),
      tags: JSON.stringify(job.tags),
    });
  }
  db.exec('COMMIT');
  console.log(`SQLite ready: ${jobs.length} jobs in ${dbPath}`);
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
} finally {
  db.close();
}
