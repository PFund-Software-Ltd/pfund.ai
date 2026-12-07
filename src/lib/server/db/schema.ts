import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";

export const task = pgTable("task", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  priority: integer("priority").notNull().default(1),
});

// mailing list: people who left their email to follow the build (launch news, progress updates)
export const subscriber = pgTable("subscriber", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(), // the database itself blocks duplicates
  source: text("source").notNull(), // where they signed up, e.g. "hero", to see which spots bring people in
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export * from "./auth.schema";
