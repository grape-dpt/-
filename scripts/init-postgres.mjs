import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required to initialize Postgres.");
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
const schemaSql = await readFile(schemaPath, "utf8");

const pool = new Pool({
  connectionString: databaseUrl
});

try {
  await pool.query(schemaSql);
  console.log("Postgres schema initialized.");
} finally {
  await pool.end();
}
