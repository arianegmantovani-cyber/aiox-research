import { NextResponse } from "next/server"
import { getTickets, getTeamMembers, getConfig } from "@/lib/sap/storage.server"
import { buildWorkload, getDashboardStats } from "@/lib/sap/analytics.server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  const [tickets, members, config] = await Promise.all([getTickets(), getTeamMembers(), getConfig()])
  const workload = buildWorkload(tickets, members, config)
  const stats = getDashboardStats(tickets, members, config)
  return NextResponse.json({ workload, stats })
}
