// Mailing-list signup: stores one email per person in the `subscriber` table.
// Not just a launch waitlist: with no login yet, this is how newcomers stay in touch.
import { form } from "$app/server";
import * as v from "valibot";
import { db } from "#lib/server/db/index.ts";
import { subscriber } from "#lib/server/db/schema.ts";

const schema = v.object({
  // trim + lowercase first, so "Bob@x.com " and "bob@x.com" count as the same email
  email: v.pipe(v.string(), v.trim(), v.toLowerCase(), v.email("Please enter a valid email")),
  // where the form sits, e.g. "hero"; sent by the page in a hidden field, so capped in case someone edits it
  source: v.pipe(v.string(), v.trim(), v.maxLength(32)),
});

export const subscribe = form(schema, async ({ email, source }) => {
  // already subscribed → do nothing (the unique column would otherwise throw), keeping their first source
  await db.insert(subscriber).values({ email, source }).onConflictDoNothing();
  // same answer either way, so the form never reveals who has signed up
  return { subscribed: true };
});
