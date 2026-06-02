import { NextRequest, NextResponse } from "next/server"
import { getTraining, saveTraining } from "@/lib/sap/storage.server"
import type { TrainingRecord } from "@/lib/sap/types"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const memberId = searchParams.get("memberId")

  let records = await getTraining()
  if (memberId) records = records.filter((r) => r.memberId === memberId)
  return NextResponse.json(records)
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<TrainingRecord> | null
  if (!body?.memberId || !body.module) {
    return NextResponse.json({ error: "memberId e module são obrigatórios." }, { status: 400 })
  }

  const records = await getTraining()
  const newRecord: TrainingRecord = {
    id: `tr-${Date.now()}`,
    memberId: body.memberId,
    module: body.module,
    completedAt: body.completedAt ?? new Date().toISOString(),
    trainer: body.trainer,
    notes: body.notes,
  }
  records.push(newRecord)
  await saveTraining(records)
  return NextResponse.json(newRecord, { status: 201 })
}
