import { NextResponse } from "next/server"
import { getConfig, saveConfig } from "@/lib/sap/storage.server"
import type { DashboardConfig } from "@/lib/sap/types"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  const config = await getConfig()
  return NextResponse.json(config)
}

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => null)) as Partial<DashboardConfig> | null
  if (!body) return NextResponse.json({ error: "Payload inválido." }, { status: 400 })

  const current = await getConfig()
  const updated: DashboardConfig = {
    modules: Array.isArray(body.modules) ? body.modules : current.modules,
    slaThresholdHours: typeof body.slaThresholdHours === "number" ? body.slaThresholdHours : current.slaThresholdHours,
    overloadThreshold: typeof body.overloadThreshold === "number" ? body.overloadThreshold : current.overloadThreshold,
  }

  await saveConfig(updated)
  return NextResponse.json(updated)
}
