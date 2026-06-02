import { NextResponse } from "next/server"
import { getTeamMembers, getVacations, getConfig } from "@/lib/sap/storage.server"
import { detectCoverageGaps } from "@/lib/sap/coverage.server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  const [members, vacations, config] = await Promise.all([
    getTeamMembers(),
    getVacations(),
    getConfig(),
  ])
  const gaps = detectCoverageGaps(members, vacations, config.modules, 30)
  return NextResponse.json({ gaps })
}
