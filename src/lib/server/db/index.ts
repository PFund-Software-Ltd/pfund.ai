import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { DATABASE_URL, VERCEL_ENV } from "$app/env/private";

// The build loads this module (through the remote functions), so a throw here fails the build.
// - production: must have a database, so fail the deploy loudly rather than ship silently broken signups
// - preview / local: no database on purpose (Preview stays away from real data), so only warn;
//   postgres() connects on the first query, so only actual database calls fail there
if (!DATABASE_URL) {
  if (VERCEL_ENV === "production") throw new Error("DATABASE_URL is not set");
  console.warn("DATABASE_URL is not set: database queries will fail");
}

const client = postgres(DATABASE_URL ?? "");

export const db = drizzle(client, { schema });
