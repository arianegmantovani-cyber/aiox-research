import { AlertTriangle, Info } from "lucide-react"

interface AlertBannerProps {
  message: string
  level?: "warning" | "info" | "danger"
}

const STYLES = {
  warning: { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.4)", color: "var(--warning)", Icon: AlertTriangle },
  danger: { bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.4)", color: "var(--error)", Icon: AlertTriangle },
  info: { bg: "var(--lime-05)", border: "var(--lime-25)", color: "var(--lime)", Icon: Info },
}

export function AlertBanner({ message, level = "warning" }: AlertBannerProps) {
  const { bg, border, color, Icon } = STYLES[level]
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.625rem 1rem",
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: "var(--radius-sm)",
        color,
        fontSize: "0.8125rem",
        fontFamily: "var(--font-mono)",
        letterSpacing: "0.04em",
      }}
    >
      <Icon size={14} style={{ flexShrink: 0 }} />
      {message}
    </div>
  )
}
