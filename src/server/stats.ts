import { createServerFn } from '@tanstack/react-start'
import { db } from '../db'
import { leerstandStats } from '../db/schema'
import { eq } from 'drizzle-orm'

export const getStats = createServerFn({ method: 'GET' }).handler(async () => {
  return db.select().from(leerstandStats).all()
})

export const upsertStat = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: {
    id?: number
    bezirk: string
    jahr: number
    kennzahl: string
    wert: number
    quelle?: string
  }}) => {
    if (data.id) {
      const { id, ...rest } = data
      const result = await db
        .update(leerstandStats)
        .set(rest)
        .where(eq(leerstandStats.id, id))
        .returning()
      return result[0]
    }
    const result = await db.insert(leerstandStats).values(data).returning()
    return result[0]
  },
)

export const deleteStat = createServerFn({ method: 'POST' }).handler(
  async ({ data: id }: { data: number }) => {
    await db.delete(leerstandStats).where(eq(leerstandStats.id, id))
    return { success: true }
  },
)
