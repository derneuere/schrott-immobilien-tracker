import { createServerFn } from '@tanstack/react-start'
import { db } from '../db'
import { problemProperties } from '../db/schema'
import { eq } from 'drizzle-orm'

export const getObjekte = createServerFn({ method: 'GET' }).handler(async () => {
  return db.select().from(problemProperties).all()
})

type ObjektInput = {
  titel: string
  beschreibung?: string
  lat: number
  lng: number
  coordsGeschaetzt?: boolean
  adresse?: string
  bezirk: string
  status: string
  eigentuemer?: string
  leerstandSeit?: string
  wohneinheiten?: number | null
  massnahmen?: string
  quellen?: string
  konfidenz?: string
  verifiziert?: boolean
}

export const createObjekt = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: ObjektInput }) => {
    const result = await db
      .insert(problemProperties)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()
    return result[0]
  },
)

export const updateObjekt = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: ObjektInput & { id: number } }) => {
    const { id, ...rest } = data
    const result = await db
      .update(problemProperties)
      .set({ ...rest, updatedAt: new Date() })
      .where(eq(problemProperties.id, id))
      .returning()
    return result[0]
  },
)

export const deleteObjekt = createServerFn({ method: 'POST' }).handler(
  async ({ data: id }: { data: number }) => {
    await db.delete(problemProperties).where(eq(problemProperties.id, id))
    return { success: true }
  },
)
