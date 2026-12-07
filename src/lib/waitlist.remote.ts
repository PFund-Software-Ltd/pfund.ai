// Landing-page waitlist: stores one email per signup in the `waitlist` table.
import { form } from "$app/server";
import * as v from "valibot";
import { db } from "#lib/server/db/index.ts";
import { waitlist } from "#lib/server/db/schema.ts";

const schema = v.object({
  // trim + lowercase first, so "Bob@x.com " and "bob@x.com" count as the same email
  email: v.pipe(v.string(), v.trim(), v.toLowerCase(), v.email("Please enter a valid email")),
});

export const joinWaitlist = form(schema, async ({ email }) => {
  // already on the list → do nothing (the unique column would otherwise throw)
  await db.insert(waitlist).values({ email }).onConflictDoNothing();
  // same answer either way, so the form never reveals who has signed up
  return { joined: true };
});
