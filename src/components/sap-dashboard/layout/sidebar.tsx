"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Ticket,
  Users,
  CalendarOff,
  BarChart3,
} from "lucide-react"

const NAV = [
  { href: "/sap-dashboard", label: "Visão Geral", icon: LayoutDashboard, exact: true },
  { href: "/sap-dashboard/tickets", label: "Chamados", icon: Ticket },
  { href: "/sap-dashboard/team", label: "Equipe & Conhecimento", icon: Users },
  { href: "/sap-dashboard/vacations", label: "Férias & Ausências", icon: CalendarOff },
  { href: "/sap-dashboard/capacity", label: "Capacidade", icon: BarChart3 },
]

export function SapSidebar() {
  const path = usePathname()

  return (
    <aside
      style={{
        width: 240,
        minHeight: "100vh",
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: "1.25rem 1rem",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="micro" style={{ marginBottom: "0.25rem" }}>SAP OPS</div>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "1.1rem",
            letterSpacing: "-0.03em",
            color: "var(--cream)",
          }}
        >
          CAPACITY HUB
        </div>
      </div>
      <nav style={{ flex: 1, padding: "0.75rem 0" }}>
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
                padding: "0.5rem 1rem",
                marginInline: "0.5rem",
                borderRadius: "var(--radius-sm)",
                color: active ? "var(--lime)" : "var(--fg2)",
                background: active ? "var(--lime-10)" : "transparent",
                fontSize: "0.875rem",
                fontWeight: active ? 600 : 400,
                textDecoration: "none",
                transition: "background 0.15s, color 0.15s",
              }}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>
      <div
        style={{
          padding: "0.75rem 1rem",
          borderTop: "1px solid var(--border)",
          fontSize: "0.75rem",
          color: "var(--fg-dim)",
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.08em",
        }}
      >
        SAP SUPPORT · N2
      </div>
    </aside>
  )
}
