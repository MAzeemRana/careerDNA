import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = new DatabaseSync(path.join(root, 'database', 'RAFA Associates.sqlite'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(root, 'database', 'schema.sql'), 'utf8'));
const jobs = JSON.parse(fs.readFileSync(path.join(root, 'database', 'jobs.json'), 'utf8'));
const insert = db.prepare(`INSERT OR IGNORE INTO jobs
  (id,title,company,company_initials,category,location,workplace,employment_type,salary_min,salary_max,currency,description,requirements,tags,posted_at,featured)
  VALUES (@id,@title,@company,@company_initials,@category,@location,@workplace,@employment_type,@salary_min,@salary_max,@currency,@description,@requirements,@tags,@posted_at,@featured)`);

try {
  db.exec('BEGIN IMMEDIATE');
  for (const job of jobs) {
    insert.run({
      ...job,
      requirements: JSON.stringify(job.requirements),
      tags: JSON.stringify(job.tags),
    });
  }
  db.exec('COMMIT');
  console.log(`SQLite ready: ${jobs.length} sample jobs in ${path.join(root, 'database', 'RAFA Associates.sqlite')}`);
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
} finally {
  db.close();
}
