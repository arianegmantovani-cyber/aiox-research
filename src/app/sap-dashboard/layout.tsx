import type { Metadata } from "next"
import { SapSidebar } from "@/components/sap-dashboard/layout/sidebar"

export const metadata: Metadata = {
  title: "SAP Capacity Hub",
  description: "Dashboard de gestão de capacidade, equipe e chamados SAP N2.",
}

export default function SapDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--dark)" }}>
      <SapSidebar />
      <main style={{ flex: 1, minWidth: 0, overflowY: "auto" }}>
        {children}
      </main>
    </div>
  )
}
