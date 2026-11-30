import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

const globalForDb = globalThis;

export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add your Supabase PostgreSQL connection string to .env."
    );
  }

  if (!globalForDb.__prospectDbClient) {
    // prepare: false is required for Supabase Transaction Pooler (PgBouncer)
    globalForDb.__prospectDbClient = postgres(connectionString, {
      prepare: false,
      ssl: "require"
    });
  }

  if (!globalForDb.__prospectDb) {
    globalForDb.__prospectDb = drizzle(globalForDb.__prospectDbClient, { schema });
  }

  return globalForDb.__prospectDb;
}

export { schema };
