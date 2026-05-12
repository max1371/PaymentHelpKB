import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import { existsSync, mkdirSync } from 'fs';

const DB_DIR = './data';
const DB_PATH = `file:${DB_DIR}/merchantguard.db`;

// Ensure data directory exists
if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true });
}

const client = createClient({ url: DB_PATH });

export const db = drizzle(client, { schema });
export { client };
