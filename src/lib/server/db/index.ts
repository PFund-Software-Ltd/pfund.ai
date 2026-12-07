import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { DATABASE_URL } from "$app/env/private";

// Don't throw at import: the build loads this module (through the remote functions), including where no
// database is set up yet (e.g. Vercel). postgres() only connects on the first query, so a missing URL fails there.
// TEMP: restore the throw once every environment has a DATABASE_URL
// if (!DATABASE_URL) throw new Error("DATABASE_URL is not set");
if (!DATABASE_URL) console.warn("DATABASE_URL is not set: database queries will fail");

const client = postgres(DATABASE_URL ?? "");

export const db = drizzle(client, { schema });
