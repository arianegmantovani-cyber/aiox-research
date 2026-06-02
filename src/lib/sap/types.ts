export type SkillLevel = "none" | "basic" | "intermediate" | "advanced"
export type TicketPriority = "low" | "medium" | "high" | "critical"
export type TicketStatus = "open" | "in_progress" | "pending_user" | "resolved" | "closed"
export type TeamLevel = "N1" | "N2" | "Senior"
export type ShiftType = "morning" | "afternoon" | "night" | "flexible"
export type AbsenceType = "vacation" | "absence" | "sick_leave" | "on_call_off"

export interface ModuleKnowledge {
  module: string
  skill: SkillLevel
}

export interface TeamMember {
  id: string
  name: string
  level: TeamLevel
  modules: ModuleKnowledge[]
  shift: ShiftType
  active: boolean
  email?: string
}

export interface Ticket {
  id: string
  externalId: string
  module: string
  priority: TicketPriority
  createdAt: string
  resolvedAt?: string
  assignedTo?: string
  status: TicketStatus
  escalatedFromN1: boolean
  slaBreached: boolean
  title?: string
}

export interface VacationRequest {
  id: string
  memberId: string
  startDate: string
  endDate: string
  type: AbsenceType
  approved: boolean
  notes?: string
  createdAt: string
}

export interface TrainingRecord {
  id: string
  memberId: string
  module: string
  completedAt: string
  trainer?: string
  notes?: string
}

export interface DashboardConfig {
  modules: string[]
  slaThresholdHours: number
  overloadThreshold: number
}

export interface HeatmapCell {
  day: number
  hour: number
  count: number
}

export interface WorkloadEntry {
  memberId: string
  memberName: string
  openTickets: number
  resolvedLast7d: number
  avgResolutionHours: number
  overloaded: boolean
}

export interface CoverageGap {
  date: string
  module: string
  availableMembers: number
  qualifiedMembers: string[]
  missingMembers: string[]
  severity: "low" | "medium" | "high"
}
