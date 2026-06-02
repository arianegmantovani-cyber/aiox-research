"use client"

import { useState } from "react"
import type { TeamMember, SkillLevel } from "@/lib/sap/types"

interface KnowledgeMatrixProps {
  members: TeamMember[]
  modules: string[]
  onSkillUpdate?: (memberId: string, module: string, skill: SkillLevel) => void
}

const SKILL_CONFIG: Record<SkillLevel, { label: string; bg: string; color: string }> = {
  none: { label: "—", bg: "var(--surface-deep)", color: "var(--fg-dim)" },
  basic: { label: "Básico", bg: "rgba(245,158,11,0.12)", color: "var(--warning)" },
  intermediate: { label: "Inter.", bg: "rgba(209,255,0,0.1)", color: "var(--lime)" },
  advanced: { label: "Avançado", bg: "rgba(209,255,0,0.22)", color: "var(--lime)" },
}

const SKILL_CYCLE: SkillLevel[] = ["none", "basic", "intermediate", "advanced"]

export function KnowledgeMatrix({ members, modules, onSkillUpdate }: KnowledgeMatrixProps) {
  const [editMode, setEditMode] = useState(false)

  function getSkill(member: TeamMember, module: string): SkillLevel {
    return member.modules.find((m) => m.module === module)?.skill ?? "none"
  }

  function cycleSkill(member: TeamMember, module: string) {
    if (!editMode || !onSkillUpdate) return
    const current = getSkill(member, module)
    const idx = SKILL_CYCLE.indexOf(current)
    const next = SKILL_CYCLE[(idx + 1) % SKILL_CYCLE.length]
    onSkillUpdate(member.id, module, next)
  }

  const gapModules = modules.filter((mod) => {
    const qualified = members.filter((m) =>
      m.modules.some((mk) => mk.module === mod && (mk.skill === "intermediate" || mk.skill === "advanced")),
    )
    return qualified.length < 2
  })

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: "0.75rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
          {gapModules.length > 0 && (
            <span style={{ color: "var(--warning)" }}>
              {gapModules.length} módulo(s) com cobertura insuficiente
            </span>
          )}
        </div>
        <button
          onClick={() => setEditMode((e) => !e)}
          style={{
            padding: "0.35rem 0.875rem",
            background: editMode ? "var(--lime)" : "transparent",
            color: editMode ? "var(--dark)" : "var(--fg2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            fontSize: "0.75rem",
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          {editMode ? "Editar: ativado" : "Editar"}
        </button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: "0.8125rem", minWidth: "max-content" }}>
          <thead>
            <tr>
              <th
                style={{
                  padding: "0.5rem 0.875rem 0.5rem 0",
                  textAlign: "left",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--fg-dim)",
                  fontWeight: 500,
                  borderBottom: "1px solid var(--border)",
                  whiteSpace: "nowrap",
                  minWidth: 140,
                }}
              >
                Consultor
              </th>
              {modules.map((mod) => {
                const isGap = gapModules.includes(mod)
                return (
                  <th
                    key={mod}
                    style={{
                      padding: "0.5rem 0.5rem",
                      textAlign: "center",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.625rem",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: isGap ? "var(--warning)" : "var(--fg-dim)",
                      fontWeight: isGap ? 700 : 500,
                      borderBottom: `1px solid ${isGap ? "var(--warning)" : "var(--border)"}`,
                      whiteSpace: "nowrap",
                      maxWidth: 90,
                      overflow: "hidden",
                    }}
                    title={mod}
                  >
                    {mod.length > 10 ? mod.slice(0, 9) + "…" : mod}
                    {isGap && " ⚠"}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {members.filter((m) => m.active).map((member) => (
              <tr key={member.id} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <td style={{ padding: "0.5rem 0.875rem 0.5rem 0", whiteSpace: "nowrap" }}>
                  <div style={{ fontWeight: 500, color: "var(--fg1)" }}>{member.name}</div>
                  <div style={{ fontSize: "0.7rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
                    {member.level} · {member.shift}
                  </div>
                </td>
                {modules.map((mod) => {
                  const skill = getSkill(member, mod)
                  const cfg = SKILL_CONFIG[skill]
                  return (
                    <td
                      key={mod}
                      onClick={() => cycleSkill(member, mod)}
                      style={{
                        padding: "0.375rem 0.5rem",
                        textAlign: "center",
                        cursor: editMode ? "pointer" : "default",
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "0.2rem 0.4rem",
                          background: cfg.bg,
                          color: cfg.color,
                          borderRadius: 2,
                          fontSize: "0.65rem",
                          fontFamily: "var(--font-mono)",
                          letterSpacing: "0.04em",
                          minWidth: 52,
                          transition: "background 0.15s",
                        }}
                      >
                        {cfg.label}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 12, display: "flex", gap: 12, flexWrap: "wrap" }}>
        {(Object.entries(SKILL_CONFIG) as [SkillLevel, typeof SKILL_CONFIG[SkillLevel]][]).map(([skill, cfg]) => (
          <div key={skill} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 24, height: 12, background: cfg.bg, borderRadius: 2 }} />
            <span style={{ fontSize: "0.7rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>{cfg.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
