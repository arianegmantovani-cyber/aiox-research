import "server-only"

import type { Ticket, TicketPriority, TicketStatus } from "./types"

export interface CsvColumnMap {
  externalId: string
  module: string
  priority: string
  createdAt: string
  resolvedAt?: string
  assignedTo?: string
  status: string
  escalatedFromN1?: string
  title?: string
}

function normalizePriority(raw: string): TicketPriority {
  const v = raw.toLowerCase().trim()
  if (v === "critical" || v === "crítico" || v === "critico" || v === "p1") return "critical"
  if (v === "high" || v === "alto" || v === "alta" || v === "p2") return "high"
  if (v === "low" || v === "baixo" || v === "baixa" || v === "p4") return "low"
  return "medium"
}

function normalizeStatus(raw: string): TicketStatus {
  const v = raw.toLowerCase().trim()
  if (v.includes("resolv") || v.includes("conclu") || v === "resolved") return "resolved"
  if (v.includes("fecha") || v === "closed") return "closed"
  if (v.includes("progresso") || v.includes("progress") || v === "in_progress") return "in_progress"
  if (v.includes("aguard") || v.includes("pending") || v === "pending_user") return "pending_user"
  return "open"
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  cells.push(current.trim())
  return cells
}

export function parseCsv(
  content: string,
  columnMap: CsvColumnMap,
  slaThresholdHours: number,
): { tickets: Ticket[]; errors: string[] } {
  const lines = content.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) return { tickets: [], errors: ["CSV sem linhas de dados."] }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"))
  const tickets: Ticket[] = []
  const errors: string[] = []

  const idx = (col: string) => {
    if (!col) return -1
    return headers.indexOf(col.toLowerCase().replace(/\s+/g, "_"))
  }

  const idxExternalId = idx(columnMap.externalId)
  const idxModule = idx(columnMap.module)
  const idxPriority = idx(columnMap.priority)
  const idxCreatedAt = idx(columnMap.createdAt)
  const idxResolvedAt = columnMap.resolvedAt ? idx(columnMap.resolvedAt) : -1
  const idxAssignedTo = columnMap.assignedTo ? idx(columnMap.assignedTo) : -1
  const idxStatus = idx(columnMap.status)
  const idxEscalated = columnMap.escalatedFromN1 ? idx(columnMap.escalatedFromN1) : -1
  const idxTitle = columnMap.title ? idx(columnMap.title) : -1

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i])
    const get = (index: number) => (index >= 0 ? (cells[index] ?? "").trim() : "")

    const externalId = get(idxExternalId)
    if (!externalId) {
      errors.push(`Linha ${i + 1}: ID externo vazio, ignorado.`)
      continue
    }

    const createdRaw = get(idxCreatedAt)
    const createdAt = new Date(createdRaw)
    if (isNaN(createdAt.getTime())) {
      errors.push(`Linha ${i + 1}: data de criação inválida "${createdRaw}", ignorado.`)
      continue
    }

    const resolvedRaw = get(idxResolvedAt)
    const resolvedAt = resolvedRaw ? new Date(resolvedRaw) : null
    const status = normalizeStatus(get(idxStatus))

    const resolvedAtStr = resolvedAt && !isNaN(resolvedAt.getTime()) ? resolvedAt.toISOString() : undefined

    const ageHours = (Date.now() - createdAt.getTime()) / 3_600_000
    const slaBreached =
      !resolvedAtStr &&
      (status === "open" || status === "in_progress" || status === "pending_user") &&
      ageHours > slaThresholdHours

    tickets.push({
      id: `imported-${externalId}-${i}`,
      externalId,
      module: get(idxModule),
      priority: normalizePriority(get(idxPriority)),
      createdAt: createdAt.toISOString(),
      resolvedAt: resolvedAtStr,
      assignedTo: get(idxAssignedTo) || undefined,
      status,
      escalatedFromN1:
        idxEscalated >= 0
          ? ["sim", "yes", "true", "1"].includes(get(idxEscalated).toLowerCase())
          : false,
      slaBreached,
      title: get(idxTitle) || undefined,
    })
  }

  return { tickets, errors }
}
