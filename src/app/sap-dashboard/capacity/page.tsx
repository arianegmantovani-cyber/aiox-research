"use client"

import { useEffect, useState, useCallback } from "react"
import type { CoverageGap, TeamMember, HeatmapCell } from "@/lib/sap/types"
import { TicketHeatmap } from "@/components/sap-dashboard/tickets/heatmap"

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

export default function CapacityPage() {
  const [gaps, setGaps] = useState<CoverageGap[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [heatmap, setHeatmap] = useState<HeatmapCell[]>([])
  const [loading, setLoading] = useState(true)
  const [filterSeverity, setFilterSeverity] = useState<"all" | "high" | "medium">("all")

  const fetchData = useCallback(async () => {
    const [covRes, teamRes, heatRes] = await Promise.all([
      fetch("/api/sap/analytics/coverage").then((r) => r.json()),
      fetch("/api/sap/team").then((r) => r.json()),
      fetch("/api/sap/analytics/heatmap").then((r) => r.json()),
    ])
    setGaps(covRes.gaps ?? [])
    setMembers(teamRes)
    setHeatmap(heatRes.heatmap ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const filtered = filterSeverity === "all" ? gaps : gaps.filter((g) => g.severity === filterSeverity)

  const highestVolumeSlots = heatmap
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const moduleGapMap = new Map<string, number>()
  for (const g of gaps) {
    moduleGapMap.set(g.module, (moduleGapMap.get(g.module) ?? 0) + 1)
  }
  const topGapModules = [...moduleGapMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)

  return (
    <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <div className="micro" style={{ marginBottom: "0.25rem" }}>Planejamento</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", letterSpacing: "-0.04em", color: "var(--cream)", margin: 0 }}>
          CAPACIDADE & COBERTURA
        </h1>
      </div>

      {loading ? (
        <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>Carregando…</div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
            <div className="aiox-panel">
              <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                <div className="aiox-panel-kicker">Próximos 30 dias</div>
                <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Gaps de Cobertura</div>
              </div>
              <div style={{ padding: "1rem 1.25rem" }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                  {(["all", "high", "medium"] as const).map((v) => (
                    <button
                      key={v}
                      onClick={() => setFilterSeverity(v)}
                      style={{
                        padding: "0.25rem 0.75rem",
                        background: filterSeverity === v ? (v === "high" ? "rgba(239,68,68,0.2)" : v === "medium" ? "rgba(245,158,11,0.2)" : "var(--lime-10)") : "transparent",
                        color: filterSeverity === v ? (v === "high" ? "var(--error)" : v === "medium" ? "var(--warning)" : "var(--lime)") : "var(--fg-dim)",
                        border: `1px solid ${filterSeverity === v ? (v === "high" ? "rgba(239,68,68,0.4)" : v === "medium" ? "rgba(245,158,11,0.4)" : "var(--lime-25)") : "var(--border)"}`,
                        borderRadius: "var(--radius-sm)",
                        fontSize: "0.7rem",
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {v === "all" ? `Todos (${gaps.length})` : v === "high" ? `Crítico (${gaps.filter((g) => g.severity === "high").length})` : `Médio (${gaps.filter((g) => g.severity === "medium").length})`}
                    </button>
                  ))}
                </div>
                {filtered.length === 0 ? (
                  <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem", padding: "0.5rem 0" }}>
                    Nenhum gap detectado.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 400, overflowY: "auto" }}>
                    {filtered.map((gap, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "0.625rem 0.875rem",
                          background: gap.severity === "high" ? "rgba(239,68,68,0.07)" : "rgba(245,158,11,0.07)",
                          border: `1px solid ${gap.severity === "high" ? "rgba(239,68,68,0.25)" : "rgba(245,158,11,0.25)"}`,
                          borderRadius: "var(--radius-sm)",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                          <span style={{ fontSize: "0.8125rem", color: "var(--fg2)", fontWeight: 500 }}>{gap.module}</span>
                          <span style={{ fontSize: "0.65rem", fontFamily: "var(--font-mono)", color: gap.severity === "high" ? "var(--error)" : "var(--warning)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                            {gap.severity === "high" ? "Sem cobertura" : "Mínima"}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
                          {gap.date}
                          {gap.missingMembers.length > 0 && ` · ausente(s): ${gap.missingMembers.join(", ")}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="aiox-panel">
                <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                  <div className="aiox-panel-kicker">Módulos mais afetados por gaps</div>
                  <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Ranking de Risco</div>
                </div>
                <div style={{ padding: "1rem 1.25rem" }}>
                  {topGapModules.length === 0 ? (
                    <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>Sem gaps identificados.</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {topGapModules.map(([module, count]) => (
                        <div key={module} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center" }}>
                          <div>
                            <div style={{ fontSize: "0.8125rem", color: "var(--fg2)" }}>{module}</div>
                            <div style={{ height: 4, background: "var(--surface-alt)", borderRadius: 2, marginTop: 4, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${(count / (topGapModules[0]?.[1] ?? 1)) * 100}%`, background: "var(--error)", borderRadius: 2 }} />
                            </div>
                          </div>
                          <span style={{ fontSize: "0.8125rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--error)" }}>
                            {count}d
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {highestVolumeSlots.length > 0 && (
                <div className="aiox-panel">
                  <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                    <div className="aiox-panel-kicker">Baseado no histórico de tickets</div>
                    <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Horários de Pico</div>
                  </div>
                  <div style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {highestVolumeSlots.map((slot, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "var(--fg-dim)", width: 80 }}>
                            {DAY_LABELS[slot.day]} {slot.hour.toString().padStart(2, "0")}h
                          </span>
                          <div style={{ flex: 1, height: 6, background: "var(--surface-alt)", borderRadius: 2, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${(slot.count / (highestVolumeSlots[0]?.count ?? 1)) * 100}%`, background: "var(--lime)", borderRadius: 2 }} />
                          </div>
                          <span style={{ fontSize: "0.8125rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--lime)" }}>
                            {slot.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="aiox-panel">
            <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              <div className="aiox-panel-kicker">Volume histórico de abertura de chamados</div>
              <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Heatmap de Demanda</div>
            </div>
            <div style={{ padding: "1.25rem" }}>
              {heatmap.every((c) => c.count === 0) ? (
                <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>
                  Importe chamados para ver o padrão de demanda por hora e dia.
                </div>
              ) : (
                <TicketHeatmap cells={heatmap} />
              )}
            </div>
          </div>

          <div className="aiox-panel" style={{ marginTop: 24 }}>
            <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              <div className="aiox-panel-kicker">Visão atual</div>
              <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Equipe por Turno</div>
            </div>
            <div style={{ padding: "1.25rem", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
              {(["morning", "afternoon", "night", "flexible"] as const).map((shift) => {
                const shiftMembers = members.filter((m) => m.active && m.shift === shift)
                const labels: Record<string, string> = { morning: "Manhã", afternoon: "Tarde", night: "Noite", flexible: "Flexível" }
                return (
                  <div key={shift} style={{ padding: "0.875rem", background: "var(--surface-alt)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-soft)" }}>
                    <div style={{ fontSize: "0.65rem", fontFamily: "var(--font-mono)", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--fg-dim)", marginBottom: 8 }}>
                      {labels[shift]}
                    </div>
                    {shiftMembers.length === 0 ? (
                      <div style={{ fontSize: "0.8125rem", color: "var(--fg-dim)" }}>Ninguém</div>
                    ) : (
                      shiftMembers.map((m) => (
                        <div key={m.id} style={{ fontSize: "0.8125rem", color: "var(--fg2)", marginBottom: 4 }}>
                          {m.name}
                          <span style={{ fontSize: "0.7rem", color: "var(--fg-dim)", marginLeft: 6 }}>{m.level}</span>
                        </div>
                      ))
                    )}
                    <div style={{ marginTop: 8, fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--lime)" }}>
                      {shiftMembers.length} pessoa(s)
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
