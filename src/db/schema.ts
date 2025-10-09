import {
  mysqlTable,
  int,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/mysql-core";

export const notes = mysqlTable("notes", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 225 }).notNull(),
  body: text("body"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
