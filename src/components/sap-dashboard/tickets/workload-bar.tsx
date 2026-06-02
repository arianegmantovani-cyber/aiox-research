"use client"

import type { WorkloadEntry } from "@/lib/sap/types"

interface WorkloadBarProps {
  entries: WorkloadEntry[]
  threshold: number
}

export function WorkloadBar({ entries, threshold }: WorkloadBarProps) {
  const max = Math.max(...entries.map((e) => e.openTickets), threshold, 1)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {entries.map((entry) => {
        const pct = Math.min((entry.openTickets / max) * 100, 100)
        const color = entry.overloaded ? "var(--error)" : entry.openTickets >= threshold * 0.7 ? "var(--warning)" : "var(--lime)"

        return (
          <div key={entry.memberId} style={{ display: "grid", gridTemplateColumns: "160px 1fr 52px", gap: 12, alignItems: "center" }}>
            <div style={{ fontSize: "0.8125rem", color: entry.overloaded ? "var(--error)" : "var(--fg2)", fontWeight: entry.overloaded ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {entry.memberName}
            </div>
            <div style={{ height: 12, background: "var(--surface-alt)", borderRadius: 2, overflow: "hidden", position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  width: `${pct}%`,
                  background: color,
                  borderRadius: 2,
                  transition: "width 0.3s",
                  boxShadow: entry.overloaded ? `0 0 8px rgba(239,68,68,0.4)` : undefined,
                }}
              />
              {entry.overloaded && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: 2,
                    background: "var(--error)",
                  }}
                />
              )}
            </div>
            <div
              style={{
                fontSize: "0.8125rem",
                fontFamily: "var(--font-mono)",
                fontVariantNumeric: "tabular-nums",
                color,
                fontWeight: 700,
                textAlign: "right",
              }}
            >
              {entry.openTickets}
            </div>
          </div>
        )
      })}
      {entries.length === 0 && (
        <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem", padding: "1rem 0" }}>
          Nenhum dado de carga de trabalho disponível.
        </div>
      )}
    </div>
  )
}
