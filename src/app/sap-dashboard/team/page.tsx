"use client"

import { useEffect, useState, useCallback } from "react"
import { KnowledgeMatrix } from "@/components/sap-dashboard/team/knowledge-matrix"
import type { TeamMember, SkillLevel } from "@/lib/sap/types"

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [modules, setModules] = useState<string[]>([])
  const [training, setTraining] = useState<{ id: string; memberId: string; module: string; completedAt: string; trainer?: string; notes?: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [addingTraining, setAddingTraining] = useState(false)
  const [trainForm, setTrainForm] = useState({ memberId: "", module: "", trainer: "", notes: "" })
  const [saveMsg, setSaveMsg] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"matrix" | "training">("matrix")

  const fetchData = useCallback(async () => {
    const [teamRes, configRes, trainRes] = await Promise.all([
      fetch("/api/sap/team").then((r) => r.json()),
      fetch("/api/sap/config").then((r) => r.json()),
      fetch("/api/sap/training").then((r) => r.json()),
    ])
    setMembers(teamRes)
    setModules(configRes.modules ?? [])
    setTraining(trainRes)
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleSkillUpdate(memberId: string, module: string, skill: SkillLevel) {
    const member = members.find((m) => m.id === memberId)
    if (!member) return
    const updatedModules = member.modules.some((mk) => mk.module === module)
      ? member.modules.map((mk) => mk.module === module ? { ...mk, skill } : mk)
      : [...member.modules, { module, skill }]
    const updated = { ...member, modules: updatedModules }
    setMembers((prev) => prev.map((m) => m.id === memberId ? updated : m))
    await fetch("/api/sap/team", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    })
    setSaveMsg("Atualizado")
    setTimeout(() => setSaveMsg(null), 2000)
  }

  async function addTraining(e: React.FormEvent) {
    e.preventDefault()
    if (!trainForm.memberId || !trainForm.module) return
    await fetch("/api/sap/training", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trainForm),
    })
    setTrainForm({ memberId: "", module: "", trainer: "", notes: "" })
    setAddingTraining(false)
    fetchData()
  }

  const TABS = [
    { id: "matrix" as const, label: "Matriz de Conhecimento" },
    { id: "training" as const, label: `Treinamentos (${training.length})` },
  ]

  const memberMap = new Map(members.map((m) => [m.id, m.name]))

  return (
    <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <div className="micro" style={{ marginBottom: "0.25rem" }}>Equipe</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.75rem", letterSpacing: "-0.04em", color: "var(--cream)", margin: 0 }}>
            EQUIPE & CONHECIMENTO
          </h1>
        </div>
        {saveMsg && (
          <div style={{ padding: "0.35rem 0.875rem", background: "var(--lime-10)", color: "var(--lime)", border: "1px solid var(--lime-25)", borderRadius: "var(--radius-sm)", fontSize: "0.8125rem", fontFamily: "var(--font-mono)" }}>
            {saveMsg}
          </div>
        )}
      </div>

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
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>Carregando…</div>
      ) : (
        <>
          {activeTab === "matrix" && (
            <div className="aiox-panel">
              <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
                <div className="aiox-panel-kicker">Clique em "Editar" para atualizar níveis de habilidade</div>
                <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Matriz de Conhecimento SAP</div>
              </div>
              <div style={{ padding: "1.25rem" }}>
                <KnowledgeMatrix members={members} modules={modules} onSkillUpdate={handleSkillUpdate} />
              </div>
            </div>
          )}

          {activeTab === "training" && (
            <div>
              <div className="aiox-panel" style={{ marginBottom: 16 }}>
                <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="aiox-panel-kicker">Histórico de capacitações da equipe</div>
                    <div className="aiox-panel-title" style={{ marginTop: "0.25rem" }}>Log de Treinamentos</div>
                  </div>
                  <button
                    onClick={() => setAddingTraining((v) => !v)}
                    style={{ padding: "0.4rem 0.875rem", background: addingTraining ? "var(--lime)" : "var(--surface-alt)", color: addingTraining ? "var(--dark)" : "var(--fg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}
                  >
                    + Registrar Treinamento
                  </button>
                </div>
                {addingTraining && (
                  <form onSubmit={addTraining} style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 12, alignItems: "flex-end" }}>
                    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Consultor *</span>
                      <select value={trainForm.memberId} onChange={(e) => setTrainForm((f) => ({ ...f, memberId: e.target.value }))} required style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.4rem", fontSize: "0.8125rem" }}>
                        <option value="">— selecione —</option>
                        {members.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Módulo *</span>
                      <select value={trainForm.module} onChange={(e) => setTrainForm((f) => ({ ...f, module: e.target.value }))} required style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.4rem", fontSize: "0.8125rem" }}>
                        <option value="">— selecione —</option>
                        {modules.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Quem treinou</span>
                      <input value={trainForm.trainer} onChange={(e) => setTrainForm((f) => ({ ...f, trainer: e.target.value }))} placeholder="Nome do instrutor" style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.4rem 0.5rem", fontSize: "0.8125rem" }} />
                    </label>
                    <button type="submit" style={{ padding: "0.4rem 1rem", background: "var(--lime)", color: "var(--dark)", border: "none", borderRadius: "var(--radius-sm)", fontWeight: 700, fontSize: "0.8125rem", cursor: "pointer" }}>
                      Salvar
                    </button>
                  </form>
                )}
                <div style={{ padding: "0 1.25rem" }}>
                  {training.length === 0 ? (
                    <div style={{ padding: "1.5rem 0", color: "var(--fg-dim)", fontSize: "0.875rem" }}>Nenhum treinamento registrado.</div>
                  ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid var(--border)" }}>
                          {["Data", "Consultor", "Módulo", "Instrutor", "Observações"].map((h) => (
                            <th key={h} style={{ padding: "0.625rem 0.5rem", textAlign: "left", fontFamily: "var(--font-mono)", fontSize: "0.65rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--fg-dim)", fontWeight: 500 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {training.sort((a, b) => b.completedAt.localeCompare(a.completedAt)).map((r) => (
                          <tr key={r.id} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                            <td style={{ padding: "0.5rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)", fontSize: "0.75rem" }}>{r.completedAt.slice(0, 10)}</td>
                            <td style={{ padding: "0.5rem", color: "var(--fg2)" }}>{memberMap.get(r.memberId) ?? r.memberId}</td>
                            <td style={{ padding: "0.5rem", color: "var(--lime)", fontWeight: 500 }}>{r.module}</td>
                            <td style={{ padding: "0.5rem", color: "var(--fg-dim)" }}>{r.trainer ?? "—"}</td>
                            <td style={{ padding: "0.5rem", color: "var(--fg-dim)", fontSize: "0.75rem" }}>{r.notes ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
