import { NextRequest, NextResponse } from "next/server"
import { getVacations, saveVacations } from "@/lib/sap/storage.server"
import type { VacationRequest } from "@/lib/sap/types"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const memberId = searchParams.get("memberId")

  let vacations = await getVacations()
  if (memberId) vacations = vacations.filter((v) => v.memberId === memberId)
  return NextResponse.json(vacations)
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<VacationRequest> | null
  if (!body?.memberId || !body.startDate || !body.endDate) {
    return NextResponse.json(
      { error: "memberId, startDate e endDate são obrigatórios." },
      { status: 400 },
    )
  }

  if (body.startDate > body.endDate) {
    return NextResponse.json(
      { error: "Data de início deve ser anterior à data de fim." },
      { status: 400 },
    )
  }

  const vacations = await getVacations()
  const newVacation: VacationRequest = {
    id: `vac-${Date.now()}`,
    memberId: body.memberId,
    startDate: body.startDate,
    endDate: body.endDate,
    type: body.type ?? "vacation",
    approved: body.approved ?? false,
    notes: body.notes,
    createdAt: new Date().toISOString(),
  }
  vacations.push(newVacation)
  await saveVacations(vacations)
  return NextResponse.json(newVacation, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<VacationRequest> | null
  if (!body?.id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 })

  const vacations = await getVacations()
  const idx = vacations.findIndex((v) => v.id === body.id)
  if (idx === -1) return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 })

  vacations[idx] = { ...vacations[idx], ...body }
  await saveVacations(vacations)
  return NextResponse.json(vacations[idx])
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 })

  const vacations = await getVacations()
  const filtered = vacations.filter((v) => v.id !== id)
  await saveVacations(filtered)
  return NextResponse.json({ ok: true })
}
