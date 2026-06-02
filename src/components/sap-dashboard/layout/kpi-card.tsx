interface KpiCardProps {
  label: string
  value: string | number
  sub?: string
  color?: "default" | "warning" | "danger" | "success"
}

const COLORS = {
  default: "var(--lime)",
  warning: "var(--warning)",
  danger: "var(--error)",
  success: "var(--success)",
}

export function KpiCard({ label, value, sub, color = "default" }: KpiCardProps) {
  return (
    <div
      className="aiox-panel"
      style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}
    >
      <div className="label" style={{ fontSize: "0.7rem" }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          fontSize: "2rem",
          letterSpacing: "-0.04em",
          color: COLORS[color],
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: "0.75rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
          {sub}
        </div>
      )}
    </div>
  )
}
