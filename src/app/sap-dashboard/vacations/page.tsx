"use client"

import { useEffect, useState, useCallback } from "react"
import { AbsenceCalendar } from "@/components/sap-dashboard/vacations/absence-calendar"
import { AbsenceForm } from "@/components/sap-dashboard/vacations/absence-form"
import type { VacationRequest, TeamMember } from "@/lib/sap/types"
import { Plus } from "lucide-react"

export default function VacationsPage() {
  const [vacations, setVacations] = useState<VacationRequest[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [activeTab, setActiveTab] = useState<"calendar" | "list">("calendar")

  const fetchData = useCallback(async () => {
    const [vacRes, teamRes] = await Promise.all([
      fetch("/api/sap/vacations").then((r) => r.json()),
      fetch("/api/sap/team").then((r) => r.json()),
    ])
    setVacations(vacRes)
    setMembers(teamRes)
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleApprove(id: string, approved: boolean) {
    await fetch("/api/sap/vacations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    })
    fetchData()
  }

  async function handleDelete(id: string) {
    await fetch(`/api/sap/vacations?id=${id}`, { method: "DELETE" })
    fetchData()
  }

  const memberMap = new Map(members.map((m) => [m.id, m]))
  const pending = vacations.filter((v) => !v.approved)

  const TYPE_LABELS: Record<string, string> = {
    vacation: "Férias",
    absence: "Ausência",
    sick_leave: "Licença Médica",
    on_call_off: "Folga Plantão",
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <div className="micro" style={{ marginBottom: "0.25rem" }}>Ausências</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", letterSpacing: "-0.04em", color: "var(--cream)", margin: 0 }}>
            FÉRIAS & AUSÊNCIAS
          </h1>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "0.5rem 1rem", background: showForm ? "var(--lime)" : "var(--surface)", color: showForm ? "var(--dark)" : "var(--fg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}
        >
          <Plus size={14} />
          Registrar Ausência
        </button>
      </div>

      {pending.length > 0 && (
        <div style={{ marginBottom: 16, padding: "0.75rem 1rem", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "var(--radius-sm)", fontSize: "0.875rem", color: "var(--warning)" }}>
          {pending.length} ausência(s) aguardando aprovação.
        </div>
      )}

      {showForm && (
        <div className="aiox-panel" style={{ padding: "1.25rem", marginBottom: 24 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.875rem", letterSpacing: "-0.01em", color: "var(--cream)", textTransform: "uppercase", marginBottom: 16 }}>
            Registrar Ausência
          </div>
          <AbsenceForm members={members} onSaved={() => { setShowForm(false); fetchData() }} />
        </div>
      )}

      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
        {[{ id: "calendar" as const, label: "Calendário" }, { id: "list" as const, label: `Lista (${vacations.length})` }].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ padding: "0.625rem 1.25rem", background: "transparent", border: "none", borderBottom: activeTab === tab.id ? "2px solid var(--lime)" : "2px solid transparent", color: activeTab === tab.id ? "var(--lime)" : "var(--fg-dim)", fontSize: "0.8125rem", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase", cursor: "pointer" }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>Carregando…</div>
      ) : (
        <>
          {activeTab === "calendar" && (
            <AbsenceCalendar
              vacations={vacations}
              members={members}
              onApprove={handleApprove}
              onDelete={handleDelete}
            />
          )}

          {activeTab === "list" && (
            <div className="aiox-panel">
              <div style={{ padding: "0 1.25rem" }}>
                {vacations.length === 0 ? (
                  <div style={{ padding: "1.5rem 0", color: "var(--fg-dim)", fontSize: "0.875rem" }}>
                    Nenhuma ausência registrada.
                  </div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--border)" }}>
                        {["Consultor", "Tipo", "Início", "Fim", "Status", "Ações"].map((h) => (
                          <th key={h} style={{ padding: "0.625rem 0.5rem", textAlign: "left", fontFamily: "var(--font-mono)", fontSize: "0.65rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--fg-dim)", fontWeight: 500 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {vacations.sort((a, b) => a.startDate.localeCompare(b.startDate)).map((v) => {
                        const member = memberMap.get(v.memberId)
                        return (
                          <tr key={v.id} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                            <td style={{ padding: "0.5rem", color: "var(--fg2)", fontWeight: 500 }}>{member?.name ?? v.memberId}</td>
                            <td style={{ padding: "0.5rem", color: "var(--fg-dim)" }}>{TYPE_LABELS[v.type] ?? v.type}</td>
                            <td style={{ padding: "0.5rem", fontFamily: "var(--font-mono)", color: "var(--fg2)", fontSize: "0.75rem" }}>{v.startDate}</td>
                            <td style={{ padding: "0.5rem", fontFamily: "var(--font-mono)", color: "var(--fg2)", fontSize: "0.75rem" }}>{v.endDate}</td>
                            <td style={{ padding: "0.5rem" }}>
                              <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: v.approved ? "var(--success)" : "var(--warning)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                {v.approved ? "Aprovada" : "Pendente"}
                              </span>
                            </td>
                            <td style={{ padding: "0.5rem" }}>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button onClick={() => handleApprove(v.id, !v.approved)} style={{ padding: "0.25rem 0.5rem", background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", fontSize: "0.7rem", cursor: "pointer", fontFamily: "var(--font-mono)" }}>
                                  {v.approved ? "Revogar" : "Aprovar"}
                                </button>
                                <button onClick={() => handleDelete(v.id)} style={{ padding: "0.25rem 0.5rem", background: "transparent", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "var(--radius-sm)", color: "var(--error)", fontSize: "0.7rem", cursor: "pointer", fontFamily: "var(--font-mono)" }}>
                                  Remover
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
