"use client"

import type { Ticket, TeamMember } from "@/lib/sap/types"

interface AgingTableProps {
  tickets: Ticket[]
  members: TeamMember[]
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: "var(--error)",
  high: "var(--warning)",
  medium: "var(--lime)",
  low: "var(--fg-dim)",
}

const PRIORITY_LABELS: Record<string, string> = {
  critical: "Crítico",
  high: "Alto",
  medium: "Médio",
  low: "Baixo",
}

function ageLabel(createdAt: string): string {
  const hours = (Date.now() - new Date(createdAt).getTime()) / 3_600_000
  if (hours < 24) return `${Math.round(hours)}h`
  const days = hours / 24
  return `${Math.round(days)}d`
}

export function AgingTable({ tickets, members }: AgingTableProps) {
  if (tickets.length === 0) {
    return (
      <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem", padding: "1rem 0" }}>
        Nenhum chamado em aging.
      </div>
    )
  }

  const memberMap = new Map(members.map((m) => [m.id, m.name]))

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border)" }}>
            {["ID", "Módulo", "Prioridade", "Responsável", "Aberto há"].map((h) => (
              <th
                key={h}
                style={{
                  padding: "0.5rem 0.75rem",
                  textAlign: "left",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--fg-dim)",
                  fontWeight: 500,
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tickets.slice(0, 50).map((t) => (
            <tr
              key={t.id}
              style={{
                borderBottom: "1px solid var(--border-soft)",
                transition: "background 0.1s",
              }}
            >
              <td style={{ padding: "0.5rem 0.75rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)", fontSize: "0.75rem" }}>
                {t.externalId}
              </td>
              <td style={{ padding: "0.5rem 0.75rem", color: "var(--fg2)" }}>{t.module}</td>
              <td style={{ padding: "0.5rem 0.75rem" }}>
                <span
                  style={{
                    color: PRIORITY_COLORS[t.priority],
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  {PRIORITY_LABELS[t.priority]}
                </span>
              </td>
              <td style={{ padding: "0.5rem 0.75rem", color: "var(--fg2)" }}>
                {t.assignedTo ? memberMap.get(t.assignedTo) ?? t.assignedTo : "—"}
              </td>
              <td style={{ padding: "0.5rem 0.75rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--error)", fontSize: "0.8125rem" }}>
                {ageLabel(t.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {tickets.length > 50 && (
        <div style={{ padding: "0.5rem 0.75rem", color: "var(--fg-dim)", fontSize: "0.75rem" }}>
          Exibindo 50 de {tickets.length} chamados em aging.
        </div>
      )}
    </div>
  )
}
