import { Pool } from 'pg';
import path from 'path';
import fs from 'fs';

let pgPoolInstance: Pool | null = null;
let schemaInitializedPromise: Promise<void> | null = null;

export function getPostgresPool(): Pool {
  if (pgPoolInstance) return pgPoolInstance;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required when DB_DRIVER=postgres');
  }

  pgPoolInstance = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
      ? false
      : { rejectUnauthorized: false },
  });

  return pgPoolInstance;
}

export async function initPostgresSchema(): Promise<void> {
  if (schemaInitializedPromise) return schemaInitializedPromise;

  schemaInitializedPromise = (async () => {
    const pool = getPostgresPool();
    const schemaPath = path.join(process.cwd(), 'src', 'db', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
    }
  })();

  return schemaInitializedPromise;
}
