import "server-only"

import type { Ticket, TeamMember, DashboardConfig, HeatmapCell, WorkloadEntry } from "./types"

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

export function buildHeatmap(tickets: Ticket[]): HeatmapCell[] {
  const map = new Map<string, number>()

  for (const t of tickets) {
    const d = new Date(t.createdAt)
    if (isNaN(d.getTime())) continue
    const key = `${d.getDay()}-${d.getHours()}`
    map.set(key, (map.get(key) ?? 0) + 1)
  }

  const cells: HeatmapCell[] = []
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      cells.push({ day, hour, count: map.get(`${day}-${hour}`) ?? 0 })
    }
  }
  return cells
}

export function buildWorkload(
  tickets: Ticket[],
  members: TeamMember[],
  config: DashboardConfig,
): WorkloadEntry[] {
  const now = Date.now()
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000

  return members
    .filter((m) => m.active)
    .map((m) => {
      const assigned = tickets.filter((t) => t.assignedTo === m.id)
      const open = assigned.filter(
        (t) => t.status === "open" || t.status === "in_progress" || t.status === "pending_user",
      )
      const resolvedRecent = assigned.filter(
        (t) =>
          (t.status === "resolved" || t.status === "closed") &&
          t.resolvedAt &&
          new Date(t.resolvedAt).getTime() >= sevenDaysAgo,
      )

      const resolutionTimes = resolvedRecent
        .map((t) => {
          if (!t.resolvedAt) return null
          const hours =
            (new Date(t.resolvedAt).getTime() - new Date(t.createdAt).getTime()) / 3_600_000
          return hours > 0 ? hours : null
        })
        .filter((h): h is number => h !== null)

      const avgHours =
        resolutionTimes.length > 0
          ? resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length
          : 0

      return {
        memberId: m.id,
        memberName: m.name,
        openTickets: open.length,
        resolvedLast7d: resolvedRecent.length,
        avgResolutionHours: Math.round(avgHours * 10) / 10,
        overloaded: open.length >= config.overloadThreshold,
      }
    })
    .sort((a, b) => b.openTickets - a.openTickets)
}

export function getAgingTickets(tickets: Ticket[], config: DashboardConfig): Ticket[] {
  const threshold = config.slaThresholdHours * 3_600_000
  const now = Date.now()
  return tickets
    .filter((t) => {
      if (t.status === "resolved" || t.status === "closed") return false
      const age = now - new Date(t.createdAt).getTime()
      return age > threshold
    })
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}

export function getDashboardStats(
  tickets: Ticket[],
  members: TeamMember[],
  config: DashboardConfig,
) {
  const open = tickets.filter(
    (t) => t.status === "open" || t.status === "in_progress" || t.status === "pending_user",
  )
  const breached = tickets.filter(
    (t) => t.slaBreached && t.status !== "resolved" && t.status !== "closed",
  )
  const workload = buildWorkload(tickets, members, config)
  const overloaded = workload.filter((w) => w.overloaded)

  const resolved = tickets.filter(
    (t) => (t.status === "resolved" || t.status === "closed") && t.resolvedAt,
  )
  const avgResolution =
    resolved.length > 0
      ? resolved.reduce((sum, t) => {
          const h =
            (new Date(t.resolvedAt!).getTime() - new Date(t.createdAt).getTime()) / 3_600_000
          return sum + Math.max(0, h)
        }, 0) / resolved.length
      : 0

  return {
    totalOpen: open.length,
    slaBreached: breached.length,
    overloadedMembers: overloaded.length,
    totalMembers: members.filter((m) => m.active).length,
    avgResolutionHours: Math.round(avgResolution * 10) / 10,
    escalatedFromN1: tickets.filter((t) => t.escalatedFromN1).length,
  }
}

export { DAY_LABELS }
