import { NextResponse } from "next/server"
import { getTeamMembers, saveTeamMembers } from "@/lib/sap/storage.server"
import type { TeamMember } from "@/lib/sap/types"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  const members = await getTeamMembers()
  return NextResponse.json(members)
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Partial<TeamMember> | null
  if (!body || !body.name) return NextResponse.json({ error: "Nome obrigatório." }, { status: 400 })

  const members = await getTeamMembers()
  const newMember: TeamMember = {
    id: `tm-${Date.now()}`,
    name: body.name,
    level: body.level ?? "N2",
    modules: body.modules ?? [],
    shift: body.shift ?? "morning",
    active: body.active ?? true,
    email: body.email,
  }
  members.push(newMember)
  await saveTeamMembers(members)
  return NextResponse.json(newMember, { status: 201 })
}

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => null)) as Partial<TeamMember> | null
  if (!body?.id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 })

  const members = await getTeamMembers()
  const idx = members.findIndex((m) => m.id === body.id)
  if (idx === -1) return NextResponse.json({ error: "Membro não encontrado." }, { status: 404 })

  members[idx] = { ...members[idx], ...body }
  await saveTeamMembers(members)
  return NextResponse.json(members[idx])
}
