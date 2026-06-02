import { getTickets, getTeamMembers, getVacations, getConfig } from "@/lib/sap/storage.server"
import { getDashboardStats, getAgingTickets } from "@/lib/sap/analytics.server"
import { detectCoverageGaps } from "@/lib/sap/coverage.server"
import { KpiCard } from "@/components/sap-dashboard/layout/kpi-card"
import { AlertBanner } from "@/components/sap-dashboard/layout/alert-banner"
import Link from "next/link"
import { ArrowRight, TicketX, Users2, Clock, TrendingUp } from "lucide-react"

export const dynamic = "force-dynamic"

function sectionTitle(label: string) {
  return (
    <div
      style={{
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        fontSize: "1rem",
        letterSpacing: "-0.02em",
        color: "var(--cream)",
        textTransform: "uppercase",
        marginBottom: 12,
      }}
    >
      {label}
    </div>
  )
}

export default async function SapDashboardPage() {
  const [tickets, members, vacations, config] = await Promise.all([
    getTickets(),
    getTeamMembers(),
    getVacations(),
    getConfig(),
  ])

  const stats = getDashboardStats(tickets, members, config)
  const aging = getAgingTickets(tickets, config)
  const gaps = detectCoverageGaps(members, vacations, config.modules, 7)
  const today = new Date().toISOString().slice(0, 10)
  const absentToday = vacations.filter((v) => v.approved && today >= v.startDate && today <= v.endDate)

  return (
    <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: "2rem" }}>
        <div className="micro" style={{ marginBottom: "0.25rem" }}>Visão Geral</div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "2rem",
            letterSpacing: "-0.04em",
            color: "var(--cream)",
            margin: 0,
          }}
        >
          SAP CAPACITY HUB
        </h1>
        <div style={{ fontSize: "0.875rem", color: "var(--fg-dim)", marginTop: 4 }}>
          {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </div>
      </div>

      {tickets.length === 0 && (
        <div style={{ marginBottom: 20 }}>
          <AlertBanner
            message="Nenhum chamado importado ainda. Vá em Chamados → Importar CSV para carregar dados do seu sistema."
            level="info"
          />
        </div>
      )}

      {absentToday.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <AlertBanner
            message={`${absentToday.length} consultor(es) ausente(s) hoje.`}
            level="warning"
          />
        </div>
      )}

      {aging.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <AlertBanner
            message={`${aging.length} chamado(s) passaram do SLA (${config.slaThresholdHours}h). Atenção imediata necessária.`}
            level="danger"
          />
        </div>
      )}

      {gaps.filter((g) => g.severity === "high").length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <AlertBanner
            message={`${gaps.filter((g) => g.severity === "high").length} gap(s) crítico(s) de cobertura nos próximos 7 dias.`}
            level="danger"
          />
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12, marginBottom: 32 }}>
        <KpiCard
          label="Chamados Abertos"
          value={stats.totalOpen}
          sub="todos os consultores"
          color={stats.totalOpen > config.overloadThreshold * stats.totalMembers * 0.6 ? "danger" : "default"}
        />
        <KpiCard
          label="SLA Estourado"
          value={stats.slaBreached}
          sub={`> ${config.slaThresholdHours}h sem resolução`}
          color={stats.slaBreached > 0 ? "danger" : "success"}
        />
        <KpiCard
          label="Sobrecarregados"
          value={`${stats.overloadedMembers}/${stats.totalMembers}`}
          sub={`≥ ${config.overloadThreshold} tickets abertos`}
          color={stats.overloadedMembers > 0 ? "warning" : "success"}
        />
        <KpiCard
          label="Resolução Média"
          value={stats.avgResolutionHours > 0 ? `${stats.avgResolutionHours}h` : "—"}
          sub="tempo médio de fechamento"
          color={stats.avgResolutionHours > config.slaThresholdHours ? "warning" : "default"}
        />
        <KpiCard
          label="Escalados do N1"
          value={stats.escalatedFromN1}
          sub="chamados recebidos do N1"
          color="warning"
        />
        <KpiCard
          label="Em Aging"
          value={aging.length}
          sub="aguardando resolução"
          color={aging.length > 0 ? "danger" : "success"}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div>
          {sectionTitle("Ações Rápidas")}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              { href: "/sap-dashboard/tickets", label: "Análise de Chamados & Heatmap", icon: TicketX },
              { href: "/sap-dashboard/team", label: "Matriz de Conhecimento da Equipe", icon: Users2 },
              { href: "/sap-dashboard/vacations", label: "Registrar Férias / Ausência", icon: Clock },
              { href: "/sap-dashboard/capacity", label: "Planejamento de Capacidade", icon: TrendingUp },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "0.75rem 1rem",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--fg2)",
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  transition: "border-color 0.15s, background 0.15s",
                }}
              >
                <Icon size={16} style={{ color: "var(--lime)", flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{label}</span>
                <ArrowRight size={14} style={{ color: "var(--fg-dim)" }} />
              </Link>
            ))}
          </div>
        </div>

        <div>
          {sectionTitle("Gaps de Cobertura (7 dias)")}
          {gaps.length === 0 ? (
            <div style={{ color: "var(--fg-dim)", fontSize: "0.875rem" }}>
              Nenhum gap de cobertura detectado nos próximos 7 dias.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {gaps.slice(0, 6).map((gap, i) => (
                <div
                  key={i}
                  style={{
                    padding: "0.625rem 0.875rem",
                    background: gap.severity === "high" ? "rgba(239,68,68,0.08)" : "rgba(245,158,11,0.08)",
                    border: `1px solid ${gap.severity === "high" ? "rgba(239,68,68,0.3)" : "rgba(245,158,11,0.3)"}`,
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.8125rem", color: "var(--fg2)", fontWeight: 500 }}>
                      {gap.module}
                    </span>
                    <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: gap.severity === "high" ? "var(--error)" : "var(--warning)" }}>
                      {gap.severity === "high" ? "SEM COBERTURA" : "COBERTURA MÍNIMA"}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)", marginTop: 2 }}>
                    {gap.date} · {gap.missingMembers.join(", ")} ausente(s)
                  </div>
                </div>
              ))}
              {gaps.length > 6 && (
                <Link href="/sap-dashboard/capacity" style={{ fontSize: "0.8125rem", color: "var(--lime)", textDecoration: "none" }}>
                  Ver todos os {gaps.length} gaps →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {aging.length > 0 && (
        <div style={{ marginTop: 32 }}>
          {sectionTitle("Chamados em Aging")}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {aging.slice(0, 5).map((t) => {
              const hours = (Date.now() - new Date(t.createdAt).getTime()) / 3_600_000
              return (
                <div
                  key={t.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr auto auto",
                    gap: 12,
                    alignItems: "center",
                    padding: "0.625rem 1rem",
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "var(--fg-dim)" }}>
                    {t.externalId}
                  </span>
                  <span style={{ fontSize: "0.875rem", color: "var(--fg2)" }}>{t.module}</span>
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: t.priority === "critical" ? "var(--error)" : "var(--warning)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {t.priority}
                  </span>
                  <span style={{ fontSize: "0.8125rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--error)" }}>
                    {hours < 24 ? `${Math.round(hours)}h` : `${Math.round(hours / 24)}d`}
                  </span>
                </div>
              )
            })}
          </div>
          {aging.length > 5 && (
            <Link href="/sap-dashboard/tickets" style={{ display: "block", marginTop: 8, fontSize: "0.8125rem", color: "var(--lime)", textDecoration: "none" }}>
              Ver todos os {aging.length} chamados em aging →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
