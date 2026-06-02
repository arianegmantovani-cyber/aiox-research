import "server-only"

import type { TeamMember, VacationRequest, CoverageGap } from "./types"

function addDays(date: Date, n: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function isAbsent(member: TeamMember, date: string, vacations: VacationRequest[]): boolean {
  return vacations.some(
    (v) => v.memberId === member.id && v.approved && date >= v.startDate && date <= v.endDate,
  )
}

export function detectCoverageGaps(
  members: TeamMember[],
  vacations: VacationRequest[],
  modules: string[],
  daysAhead = 30,
): CoverageGap[] {
  const gaps: CoverageGap[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = 0; i < daysAhead; i++) {
    const date = isoDate(addDays(today, i))

    for (const module of modules) {
      const qualified = members.filter(
        (m) =>
          m.active &&
          m.modules.some(
            (mk) => mk.module === module && (mk.skill === "intermediate" || mk.skill === "advanced"),
          ),
      )

      const available = qualified.filter((m) => !isAbsent(m, date, vacations))
      const absent = qualified.filter((m) => isAbsent(m, date, vacations))

      if (available.length === 0 && qualified.length > 0) {
        gaps.push({
          date,
          module,
          availableMembers: available.length,
          qualifiedMembers: qualified.map((m) => m.name),
          missingMembers: absent.map((m) => m.name),
          severity: "high",
        })
      } else if (available.length === 1 && qualified.length > 1) {
        gaps.push({
          date,
          module,
          availableMembers: available.length,
          qualifiedMembers: qualified.map((m) => m.name),
          missingMembers: absent.map((m) => m.name),
          severity: "medium",
        })
      }
    }
  }

  return gaps.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date)
    const sev = { high: 0, medium: 1, low: 2 }
    return sev[a.severity] - sev[b.severity]
  })
}
