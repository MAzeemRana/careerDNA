import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'database', 'RAFA Associates.sqlite');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(process.cwd(), 'database', 'schema.sql'), 'utf8'));

export function parseJob(row) {
  if (!row) return null;
  return {
    ...row,
    requirements: JSON.parse(row.requirements || '[]'),
    tags: JSON.parse(row.tags || '[]'),
    featured: Boolean(row.featured),
  };
}

export default db;
