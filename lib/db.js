import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { migrate } from './migrate.js';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'database', 'RAFA Associates.sqlite');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
db.exec(fs.readFileSync(path.join(process.cwd(), 'database', 'schema.sql'), 'utf8'));
migrate(db);

function parseJson(value, fallback) {
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value || '') ?? fallback;
  } catch {
    return fallback;
  }
}

export function parseJob(row) {
  if (!row) return null;
  return {
    ...row,
    requirements: parseJson(row.requirements, []),
    tags: parseJson(row.tags, []),
    featured: Boolean(row.featured),
    is_demo: Boolean(row.is_demo),
  };
}

export default db;
