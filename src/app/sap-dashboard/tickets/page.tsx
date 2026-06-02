"use client"

import { useEffect, useState, useCallback } from "react"
import { TicketHeatmap } from "@/components/sap-dashboard/tickets/heatmap"
import { WorkloadBar } from "@/components/sap-dashboard/tickets/workload-bar"
import { AgingTable } from "@/components/sap-dashboard/tickets/aging-table"
import { CsvImport } from "@/components/sap-dashboard/tickets/csv-import"
import type { HeatmapCell, Ticket, TeamMember, WorkloadEntry } from "@/lib/sap/types"
import { Upload } from "lucide-react"

export default function TicketsPage() {
  const [heatmap, setHeatmap] = useState<HeatmapCell[]>([])
  const [aging, setAging] = useState<Ticket[]>([])
  const [workload, setWorkload] = useState<WorkloadEntry[]>([])
  const [threshold, setThreshold] = useState(10)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showImport, setShowImport] = useState(false)
  const [activeTab, setActiveTab] = useState<"heatmap" | "workload" | "aging">("heatmap")

  const fetchData = useCallback(async () => {
    setLoading(true)
    const [heatRes, workRes, membersRes] = await Promise.all([
      fetch("/api/sap/analytics/heatmap").then((r) => r.json()),
      fetch("/api/sap/analytics/workload").then((r) => r.json()),
      fetch("/api/sap/team").then((r) => r.json()),
    ])
    setHeatmap(heatRes.heatmap ?? [])
    setAging(heatRes.aging ?? [])
    setWorkload(workRes.workload ?? [])
    setThreshold(workRes.stats?.overloadThreshold ?? 10)
    setMembers(membersRes)
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const TABS = [
    { id: "heatmap" as const, label: "Heatmap de Volume" },
    { id: "workload" as const, label: "Carga por Consultor" },
    { id: "aging" as const, label: `Aging (${aging.length})` },
  ]

  return (
    <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <div className="micro" style={{ marginBottom: "0.25rem" }}>Chamados</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", letterSpacing: "-0.04em", color: "var(--cream)", margin: 0 }}>
            ANÁLISE DE CHAMADOS
          </h1>
        </div>
        <button
          onClick={() => setShowImport((s) => !s)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0.5rem 1rem",
            background: showImport ? "var(--lime)" : "var(--surface)",
            color: showImport ? "var(--dark)" : "var(--fg2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            fontSize: "0.8125rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Upload size={14} />
          Importar CSV
        </button>
      </div>

      {showImport && (
        <div className="aiox-panel" style={{ padding: "1.25rem", marginBottom: 24 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.875rem", letterSpacing: "-0.01em", color: "var(--cream)", textTransform: "uppercase", marginBottom: 12 }}>
            Importar Chamados do CSV
          </div>
          <CsvImport
            onImported={() => {
              setShowImport(false)
              fetchData()
            }}
          />
        </div>
      )}

      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "0.625rem 1.25rem",
              background: "transparent",
              border: "none",
              borderBottom: activeTab === tab.id ? "2px solid var(--lime)" : "2px solid transparent",
              color: activeTab === tab.id ? "var(--lime)" : "var(--fg-dim)",
              fontSize: "0.8125rem",
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "color 0.15s",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>Carregando dados…</div>
      ) : (
        <>
          {activeTab === "heatmap" && (
            <div className="aiox-panel">
              <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                <div className="aiox-panel-kicker">Volume por Hora e Dia da Semana</div>
                <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Heatmap de Abertura</div>
              </div>
              <div style={{ padding: "1.25rem" }}>
                {heatmap.every((c) => c.count === 0) ? (
                  <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem", padding: "1rem 0" }}>
                    Sem dados de chamados. Importe um CSV para ver o heatmap.
                  </div>
                ) : (
                  <TicketHeatmap cells={heatmap} />
                )}
              </div>
            </div>
          )}

          {activeTab === "workload" && (
            <div className="aiox-panel">
              <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                <div className="aiox-panel-kicker">Chamados abertos por consultor</div>
                <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Carga de Trabalho</div>
              </div>
              <div style={{ padding: "1.25rem" }}>
                <WorkloadBar entries={workload} threshold={threshold} />
              </div>
            </div>
          )}

          {activeTab === "aging" && (
            <div className="aiox-panel">
              <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                <div className="aiox-panel-kicker">Chamados sem resolução além do SLA</div>
                <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Chamados em Aging</div>
              </div>
              <div style={{ padding: "1.25rem" }}>
                <AgingTable tickets={aging} members={members} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
