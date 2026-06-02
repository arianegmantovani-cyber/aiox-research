"use client"

import { useState } from "react"
import type { TeamMember, AbsenceType } from "@/lib/sap/types"

interface AbsenceFormProps {
  members: TeamMember[]
  onSaved: () => void
}

const ABSENCE_TYPES: { value: AbsenceType; label: string }[] = [
  { value: "vacation", label: "Férias" },
  { value: "absence", label: "Ausência" },
  { value: "sick_leave", label: "Licença Médica" },
  { value: "on_call_off", label: "Folga de Plantão" },
]

export function AbsenceForm({ members, onSaved }: AbsenceFormProps) {
  const [memberId, setMemberId] = useState("")
  const [type, setType] = useState<AbsenceType>("vacation")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!memberId || !startDate || !endDate) {
      setError("Preencha todos os campos obrigatórios.")
      return
    }
    if (startDate > endDate) {
      setError("Data de início deve ser anterior ao fim.")
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/sap/vacations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, type, startDate, endDate, notes }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Erro ao registrar.")
      setMemberId("")
      setStartDate("")
      setEndDate("")
      setNotes("")
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Consultor *</span>
          <select
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            required
            style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.5rem", fontSize: "0.875rem" }}
          >
            <option value="">— selecione —</option>
            {members.filter((m) => m.active).map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Tipo *</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as AbsenceType)}
            style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.5rem", fontSize: "0.875rem" }}
          >
            {ABSENCE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Data de início *</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
            style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.5rem", fontSize: "0.875rem" }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Data de fim *</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
            style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.5rem", fontSize: "0.875rem" }}
          />
        </label>
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>Observações</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.5rem", fontSize: "0.875rem", resize: "vertical" }}
        />
      </label>
      {error && <div style={{ color: "var(--error)", fontSize: "0.8125rem" }}>{error}</div>}
      <button
        type="submit"
        disabled={loading}
        style={{ alignSelf: "flex-start", padding: "0.5rem 1.25rem", background: "var(--lime)", color: "var(--dark)", border: "none", borderRadius: "var(--radius-sm)", fontWeight: 700, fontSize: "0.875rem", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}
      >
        {loading ? "Salvando..." : "Registrar Ausência"}
      </button>
    </form>
  )
}
