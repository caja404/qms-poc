import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const UpdateSettingsSchema = z.object({
  storeName: z.string().optional(),
  counters: z.array(z.string()).optional(),
  voiceEnabled: z.boolean().optional(),
  voiceLang: z.string().optional(),
  avgPrepMinutes: z.number().int().optional(),
  autoCallEnabled: z.boolean().optional(),
})

async function getOrCreateSettings() {
  let settings = await prisma.settings.findUnique({ where: { id: 1 } })
  if (!settings) {
    settings = await prisma.settings.create({ data: { id: 1 } })
  }
  return settings
}

export async function GET() {
  try {
    const settings = await getOrCreateSettings()
    return NextResponse.json({ ...settings, counters: JSON.parse(settings.counters) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const data = UpdateSettingsSchema.parse(body)

    const updateData: Record<string, unknown> = { ...data }
    if (data.counters) updateData.counters = JSON.stringify(data.counters)

    const settings = await prisma.settings.upsert({
      where: { id: 1 },
      update: updateData,
      create: { id: 1, ...updateData },
    })
    return NextResponse.json({ ...settings, counters: JSON.parse(settings.counters) })
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: err.issues }, { status: 400 })
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
