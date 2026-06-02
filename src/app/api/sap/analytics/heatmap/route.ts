import { NextResponse } from "next/server"
import { getTickets } from "@/lib/sap/storage.server"
import { buildHeatmap, getAgingTickets } from "@/lib/sap/analytics.server"
import { getConfig } from "@/lib/sap/storage.server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  const [tickets, config] = await Promise.all([getTickets(), getConfig()])
  const heatmap = buildHeatmap(tickets)
  const aging = getAgingTickets(tickets, config)
  return NextResponse.json({ heatmap, aging })
}
