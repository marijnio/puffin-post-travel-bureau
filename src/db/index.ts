import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { getServerEnv } from "@/lib/env";
import * as schema from "@/db/schema";
import { initializeDatabase } from "@/db/init";

type BureauGlobal = typeof globalThis & {
  __puffinSqlite?: Database.Database;
  __puffinDb?: BetterSQLite3Database<typeof schema>;
};

const g = globalThis as BureauGlobal;

function createConnection() {
  const { databasePath } = getServerEnv();
  const resolved = path.isAbsolute(databasePath)
    ? databasePath
    : path.join(/*turbopackIgnore: true*/ process.cwd(), databasePath);

  fs.mkdirSync(path.dirname(resolved), { recursive: true });

  const sqlite = new Database(resolved);
  initializeDatabase(sqlite);
  const db = drizzle(sqlite, { schema });
  return { sqlite, db };
}

export function getSqlite(): Database.Database {
  if (!g.__puffinSqlite) {
    const conn = createConnection();
    g.__puffinSqlite = conn.sqlite;
    g.__puffinDb = conn.db;
  }
  return g.__puffinSqlite;
}

export function getDb(): BetterSQLite3Database<typeof schema> {
  if (!g.__puffinDb) {
    const conn = createConnection();
    g.__puffinSqlite = conn.sqlite;
    g.__puffinDb = conn.db;
  }
  return g.__puffinDb;
}
