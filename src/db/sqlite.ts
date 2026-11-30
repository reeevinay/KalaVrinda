import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let sqliteDbInstance: Database.Database | null = null;

export function getSqliteDb(): Database.Database {
  if (sqliteDbInstance) return sqliteDbInstance;

  const dbUrl = process.env.DATABASE_URL || './kalavrinda.sqlite';
  const resolvedPath = path.isAbsolute(dbUrl) ? dbUrl : path.resolve(process.cwd(), dbUrl);

  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  sqliteDbInstance = new Database(resolvedPath);
  sqliteDbInstance.pragma('journal_mode = WAL');
  sqliteDbInstance.pragma('foreign_keys = ON');

  // Initialize schema if tables don't exist
  initSqliteSchema(sqliteDbInstance);

  return sqliteDbInstance;
}

function initSqliteSchema(db: Database.Database) {
  const schemaPath = path.join(process.cwd(), 'src', 'db', 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql);
  }
}
