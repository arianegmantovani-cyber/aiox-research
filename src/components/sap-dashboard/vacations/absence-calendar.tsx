"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { VacationRequest, TeamMember } from "@/lib/sap/types"

interface AbsenceCalendarProps {
  vacations: VacationRequest[]
  members: TeamMember[]
  onApprove?: (id: string, approved: boolean) => void
  onDelete?: (id: string) => void
}

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

const TYPE_COLORS: Record<string, string> = {
  vacation: "var(--lime)",
  absence: "var(--warning)",
  sick_leave: "var(--error)",
  on_call_off: "var(--blue)",
}

const TYPE_LABELS: Record<string, string> = {
  vacation: "Férias",
  absence: "Ausência",
  sick_leave: "Licença Médica",
  on_call_off: "Folga Plantão",
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function AbsenceCalendar({ vacations, members, onApprove, onDelete }: AbsenceCalendarProps) {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selected, setSelected] = useState<string | null>(null)

  const memberMap = new Map(members.map((m) => [m.id, m]))

  function prev() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function next() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  function vacationsOnDay(day: number): VacationRequest[] {
    const date = isoDate(new Date(year, month, day))
    return vacations.filter((v) => date >= v.startDate && date <= v.endDate)
  }

  const selectedVac = selected ? vacations.find((v) => v.id === selected) : null

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <button onClick={prev} style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", cursor: "pointer", padding: "0.25rem 0.5rem" }}>
            <ChevronLeft size={16} />
          </button>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.03em", flex: 1, textAlign: "center" }}>
            {MONTH_NAMES[month]} {year}
          </div>
          <button onClick={next} style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", cursor: "pointer", padding: "0.25rem 0.5rem" }}>
            <ChevronRight size={16} />
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, marginBottom: 4 }}>
          {DAY_NAMES.map((d) => (
            <div key={d} style={{ textAlign: "center", fontSize: "0.65rem", fontFamily: "var(--font-mono)", color: "var(--fg-dim)", letterSpacing: "0.08em", padding: "0.25rem 0" }}>
              {d}
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
          {Array.from({ length: firstDay }, (_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1
            const dayVacs = vacationsOnDay(day)
            const isToday = isoDate(new Date(year, month, day)) === isoDate(today)
            return (
              <div
                key={day}
                style={{
                  minHeight: 52,
                  background: isToday ? "var(--lime-10)" : "var(--surface)",
                  border: `1px solid ${isToday ? "var(--lime-25)" : "var(--border-soft)"}`,
                  borderRadius: "var(--radius-sm)",
                  padding: "0.25rem 0.375rem",
                  cursor: dayVacs.length > 0 ? "pointer" : "default",
                }}
                onClick={() => dayVacs.length > 0 && setSelected(dayVacs[0].id)}
              >
                <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: isToday ? "var(--lime)" : "var(--fg-dim)", fontWeight: isToday ? 700 : 400, marginBottom: 2 }}>
                  {day}
                </div>
                {dayVacs.slice(0, 3).map((v) => {
                  const member = memberMap.get(v.memberId)
                  return (
                    <div
                      key={v.id}
                      style={{
                        fontSize: "0.6rem",
                        fontFamily: "var(--font-mono)",
                        background: v.approved ? TYPE_COLORS[v.type] : "rgba(150,150,150,0.2)",
                        color: v.approved ? (v.type === "vacation" ? "var(--dark)" : "var(--cream)") : "var(--fg-dim)",
                        borderRadius: 2,
                        padding: "0 3px",
                        marginBottom: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        opacity: v.approved ? 1 : 0.7,
                      }}
                      title={`${member?.name ?? v.memberId} - ${TYPE_LABELS[v.type]}${!v.approved ? " (pendente)" : ""}`}
                    >
                      {member?.name.split(" ")[0] ?? v.memberId}
                    </div>
                  )
                })}
                {dayVacs.length > 3 && (
                  <div style={{ fontSize: "0.55rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
                    +{dayVacs.length - 3}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div>
        {selectedVac ? (
          <div className="aiox-panel" style={{ padding: "1rem" }}>
            <div style={{ fontSize: "0.65rem", fontFamily: "var(--font-mono)", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--fg-dim)", marginBottom: 8 }}>
              Detalhe
            </div>
            <div style={{ fontWeight: 600, color: "var(--cream)", marginBottom: 4 }}>
              {memberMap.get(selectedVac.memberId)?.name ?? selectedVac.memberId}
            </div>
            <div style={{ fontSize: "0.8125rem", color: TYPE_COLORS[selectedVac.type], fontFamily: "var(--font-mono)", marginBottom: 8 }}>
              {TYPE_LABELS[selectedVac.type]}
            </div>
            <div style={{ fontSize: "0.8125rem", color: "var(--fg2)", marginBottom: 4 }}>
              {selectedVac.startDate} → {selectedVac.endDate}
            </div>
            {selectedVac.notes && (
              <div style={{ fontSize: "0.8125rem", color: "var(--fg-dim)", marginBottom: 12 }}>
                {selectedVac.notes}
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: selectedVac.approved ? "var(--success)" : "var(--warning)",
              }} />
              <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: selectedVac.approved ? "var(--success)" : "var(--warning)" }}>
                {selectedVac.approved ? "Aprovada" : "Pendente"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {onApprove && (
                <button
                  onClick={() => { onApprove(selectedVac.id, !selectedVac.approved); setSelected(null) }}
                  style={{ padding: "0.35rem 0.75rem", background: selectedVac.approved ? "var(--surface-alt)" : "var(--lime)", color: selectedVac.approved ? "var(--fg2)" : "var(--dark)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", fontSize: "0.75rem", cursor: "pointer", fontWeight: 600 }}
                >
                  {selectedVac.approved ? "Revogar" : "Aprovar"}
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => { onDelete(selectedVac.id); setSelected(null) }}
                  style={{ padding: "0.35rem 0.75rem", background: "rgba(239,68,68,0.1)", color: "var(--error)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "var(--radius-sm)", fontSize: "0.75rem", cursor: "pointer" }}
                >
                  Remover
                </button>
              )}
              <button
                onClick={() => setSelected(null)}
                style={{ padding: "0.35rem 0.75rem", background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--fg-dim)", fontSize: "0.75rem", cursor: "pointer" }}
              >
                Fechar
              </button>
            </div>
          </div>
        ) : (
          <div className="aiox-panel" style={{ padding: "1rem" }}>
            <div style={{ fontSize: "0.65rem", fontFamily: "var(--font-mono)", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--fg-dim)", marginBottom: 12 }}>
              Legenda
            </div>
            {Object.entries(TYPE_LABELS).map(([type, label]) => (
              <div key={type} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 16, height: 10, background: TYPE_COLORS[type], borderRadius: 2 }} />
                <span style={{ fontSize: "0.8125rem", color: "var(--fg2)" }}>{label}</span>
              </div>
            ))}
            <div style={{ marginTop: 12, padding: "0.75rem", background: "rgba(150,150,150,0.08)", borderRadius: "var(--radius-sm)", fontSize: "0.75rem", color: "var(--fg-dim)" }}>
              Clique em um dia com ausências para ver detalhes.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
