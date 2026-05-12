import 'dotenv/config'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { db, schema } from '../db/index.ts'
import { eq } from 'drizzle-orm'

const app = new Hono()

app.use('/api/*', cors({
  origin: 'http://localhost:3000',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowHeaders: ['Content-Type'],
}))

// ── Folders ──

app.get('/api/folders', async (c) => {
  const allFolders = await db.select().from(schema.folders)
  return c.json(allFolders)
})

app.post('/api/folders', async (c) => {
  const body = await c.req.json<{ name: string; parentId?: number | null }>()
  const result = await db.insert(schema.folders).values({
    name: body.name,
    parentId: body.parentId ?? null,
  })
  const insertId = result[0].insertId
  const [created] = await db.select().from(schema.folders).where(eq(schema.folders.id, insertId))
  return c.json(created, 201)
})

app.put('/api/folders/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body = await c.req.json<{ name: string }>()
  await db.update(schema.folders).set({ name: body.name }).where(eq(schema.folders.id, id))
  const [updated] = await db.select().from(schema.folders).where(eq(schema.folders.id, id))
  return c.json(updated)
})

app.delete('/api/folders/:id', async (c) => {
  const id = Number(c.req.param('id'))

  // Recursively collect all descendant folder IDs
  const allIds: number[] = [id]
  const collectChildren = async (parentId: number) => {
    const children = await db.select().from(schema.folders).where(eq(schema.folders.parentId, parentId))
    for (const child of children) {
      allIds.push(child.id)
      await collectChildren(child.id)
    }
  }
  await collectChildren(id)

  // Delete molecules in all folders
  for (const folderId of allIds) {
    await db.delete(schema.molecules).where(eq(schema.molecules.folderId, folderId))
  }
  // Delete folders (children first)
  for (const folderId of allIds.reverse()) {
    await db.delete(schema.folders).where(eq(schema.folders.id, folderId))
  }

  return c.json({ ok: true })
})

// ── Molecules ──

app.get('/api/folders/:folderId/molecules', async (c) => {
  const folderId = Number(c.req.param('folderId'))
  const mols = await db.select().from(schema.molecules).where(eq(schema.molecules.folderId, folderId))
  return c.json(mols)
})

app.post('/api/molecules', async (c) => {
  const body = await c.req.json<{ folderId: number; name: string; smiles: string }>()
  const result = await db.insert(schema.molecules).values({
    folderId: body.folderId,
    name: body.name,
    smiles: body.smiles,
  })
  const insertId = result[0].insertId
  const [created] = await db.select().from(schema.molecules).where(eq(schema.molecules.id, insertId))
  return c.json(created, 201)
})

app.put('/api/molecules/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body = await c.req.json<{ name?: string; smiles?: string }>()
  const updates: Record<string, unknown> = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.smiles !== undefined) updates.smiles = body.smiles
  await db.update(schema.molecules).set(updates).where(eq(schema.molecules.id, id))
  const [updated] = await db.select().from(schema.molecules).where(eq(schema.molecules.id, id))
  return c.json(updated)
})

app.delete('/api/molecules/:id', async (c) => {
  const id = Number(c.req.param('id'))
  await db.delete(schema.molecules).where(eq(schema.molecules.id, id))
  return c.json({ ok: true })
})

const port = Number(process.env.PORT) || 4000
console.log(`🧪 ChemLab API running on http://localhost:${port}`)

serve({ fetch: app.fetch, port })
