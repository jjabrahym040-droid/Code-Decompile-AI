import { integer, pgTable, serial, timestamp, varchar } from 'drizzle-orm/pg-core';
import { usersTable } from './auth';

export const projectsTable = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id')
    .notNull()
    .references(() => usersTable.id, { onDelete: 'cascade' }),
  fileName: varchar('file_name', { length: 500 }).notNull(),
  fileSizeBytes: integer('file_size_bytes').notNull(),
  publicKey: varchar('public_key', { length: 255 }).notNull(),
  uploadedAt: timestamp('uploaded_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Project = typeof projectsTable.$inferSelect;
export type InsertProject = typeof projectsTable.$inferInsert;
