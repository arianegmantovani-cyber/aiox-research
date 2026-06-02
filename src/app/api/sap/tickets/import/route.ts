import { NextRequest, NextResponse } from "next/server"
import { getTickets, saveTickets, getConfig } from "@/lib/sap/storage.server"
import { parseCsv } from "@/lib/sap/csv-parser.server"
import type { CsvColumnMap } from "@/lib/sap/csv-parser.server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  const formData = await request.formData().catch(() => null)
  if (!formData) return NextResponse.json({ error: "Payload inválido." }, { status: 400 })

  const file = formData.get("file")
  const mappingRaw = formData.get("mapping")

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Arquivo CSV obrigatório." }, { status: 400 })
  }

  if (!mappingRaw || typeof mappingRaw !== "string") {
    return NextResponse.json({ error: "Mapeamento de colunas obrigatório." }, { status: 400 })
  }

  let columnMap: CsvColumnMap
  try {
    columnMap = JSON.parse(mappingRaw) as CsvColumnMap
  } catch {
    return NextResponse.json({ error: "Mapeamento JSON inválido." }, { status: 400 })
  }

  if (!columnMap.externalId || !columnMap.module || !columnMap.priority || !columnMap.createdAt || !columnMap.status) {
    return NextResponse.json(
      { error: "Mapeamento deve incluir: externalId, module, priority, createdAt, status." },
      { status: 400 },
    )
  }

  const content = await (file as File).text()
  const config = await getConfig()
  const { tickets: newTickets, errors } = parseCsv(content, columnMap, config.slaThresholdHours)

  const existing = await getTickets()
  const existingIds = new Set(existing.map((t) => t.externalId))
  const toAdd = newTickets.filter((t) => !existingIds.has(t.externalId))

  await saveTickets([...existing, ...toAdd])

  return NextResponse.json({
    imported: toAdd.length,
    skipped: newTickets.length - toAdd.length,
    errors,
  })
}
