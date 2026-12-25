// Brings a database created by an earlier version up to the current schema.
// schema.sql only creates missing tables, so column changes need handling here.
export function migrate(db) {
  const hasColumn = (table, column) =>
    db.prepare(`PRAGMA table_info(${table})`).all().some((col) => col.name === column);

  const hasTable = (table) =>
    Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(table));

  if (!hasColumn('jobs', 'is_demo')) {
    db.exec('ALTER TABLE jobs ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0');
  }

  if (!hasColumn('applications', 'user_id')) {
    db.exec('ALTER TABLE applications ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL');
  }

  // saved_jobs moved from an email-based list to a signed-in user list.
  const legacySavedJobs = hasTable('saved_jobs')
    && hasColumn('saved_jobs', 'candidate_email')
    && !hasColumn('saved_jobs', 'user_id');

  if (legacySavedJobs) {
    db.exec(`
      CREATE TABLE saved_jobs_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, job_id)
      );
      INSERT OR IGNORE INTO saved_jobs_new (user_id, job_id, created_at)
        SELECT u.id, s.job_id, s.created_at
        FROM saved_jobs s JOIN users u ON u.email = s.candidate_email COLLATE NOCASE;
      DROP TABLE saved_jobs;
      ALTER TABLE saved_jobs_new RENAME TO saved_jobs;
    `);
  }

  db.exec('CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(job_id)');
}
