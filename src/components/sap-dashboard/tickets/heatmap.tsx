"use client"

import type { HeatmapCell } from "@/lib/sap/types"

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
const HOURS = Array.from({ length: 24 }, (_, i) => i)

interface HeatmapProps {
  cells: HeatmapCell[]
}

function intensity(count: number, max: number): string {
  if (max === 0 || count === 0) return "rgba(209,255,0,0)"
  const ratio = count / max
  if (ratio < 0.2) return "rgba(209,255,0,0.08)"
  if (ratio < 0.4) return "rgba(209,255,0,0.2)"
  if (ratio < 0.6) return "rgba(209,255,0,0.38)"
  if (ratio < 0.8) return "rgba(209,255,0,0.6)"
  return "rgba(209,255,0,0.85)"
}

export function TicketHeatmap({ cells }: HeatmapProps) {
  const max = Math.max(...cells.map((c) => c.count), 1)

  const getCell = (day: number, hour: number) =>
    cells.find((c) => c.day === day && c.hour === hour)

  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ minWidth: 640 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "48px repeat(24, 1fr)",
            gap: 2,
            marginBottom: 4,
          }}
        >
          <div />
          {HOURS.map((h) => (
            <div
              key={h}
              style={{
                textAlign: "center",
                fontSize: "0.625rem",
                fontFamily: "var(--font-mono)",
                color: "var(--fg-dim)",
                letterSpacing: "0.04em",
              }}
            >
              {h.toString().padStart(2, "0")}h
            </div>
          ))}
        </div>
        {DAY_LABELS.map((day, dayIdx) => (
          <div
            key={day}
            style={{
              display: "grid",
              gridTemplateColumns: "48px repeat(24, 1fr)",
              gap: 2,
              marginBottom: 2,
            }}
          >
            <div
              style={{
                fontSize: "0.7rem",
                fontFamily: "var(--font-mono)",
                color: "var(--fg-dim)",
                display: "flex",
                alignItems: "center",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {day}
            </div>
            {HOURS.map((hour) => {
              const cell = getCell(dayIdx, hour)
              const count = cell?.count ?? 0
              return (
                <div
                  key={hour}
                  title={`${day} ${hour}h: ${count} chamado${count !== 1 ? "s" : ""}`}
                  style={{
                    height: 28,
                    background: intensity(count, max),
                    border: "1px solid var(--border-soft)",
                    borderRadius: 2,
                    cursor: count > 0 ? "default" : "default",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.55rem",
                    color: count > max * 0.5 ? "var(--dark)" : "var(--fg-dim)",
                    fontFamily: "var(--font-mono)",
                    transition: "opacity 0.15s",
                  }}
                >
                  {count > 0 ? count : ""}
                </div>
              )
            })}
          </div>
        ))}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 12,
            paddingLeft: 52,
          }}
        >
          <span style={{ fontSize: "0.625rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
            Baixo
          </span>
          {[0.08, 0.2, 0.38, 0.6, 0.85].map((alpha, i) => (
            <div
              key={i}
              style={{
                width: 20,
                height: 12,
                background: `rgba(209,255,0,${alpha})`,
                border: "1px solid var(--border-soft)",
                borderRadius: 2,
              }}
            />
          ))}
          <span style={{ fontSize: "0.625rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
            Alto
          </span>
        </div>
      </div>
    </div>
  )
}
