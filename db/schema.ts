import { mysqlTable, int, varchar, text, timestamp } from 'drizzle-orm/mysql-core'

export const folders = mysqlTable('folders', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  parentId: int('parent_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
})

export const molecules = mysqlTable('molecules', {
  id: int('id').primaryKey().autoincrement(),
  folderId: int('folder_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  smiles: text('smiles').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
})
