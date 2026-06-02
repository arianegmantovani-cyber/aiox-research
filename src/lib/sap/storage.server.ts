import "server-only"

import { readFile, writeFile, mkdir } from "node:fs/promises"
import path from "node:path"
import type {
  TeamMember,
  Ticket,
  VacationRequest,
  TrainingRecord,
  DashboardConfig,
} from "./types"

const DATA_DIR = path.resolve(process.cwd(), "data/sap")

async function ensureDir() {
  await mkdir(DATA_DIR, { recursive: true })
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(path.join(DATA_DIR, file), "utf-8")
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await ensureDir()
  await writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf-8")
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  return readJson("team-members.json", [])
}

export async function saveTeamMembers(members: TeamMember[]): Promise<void> {
  return writeJson("team-members.json", members)
}

export async function getTickets(): Promise<Ticket[]> {
  return readJson("tickets.json", [])
}

export async function saveTickets(tickets: Ticket[]): Promise<void> {
  return writeJson("tickets.json", tickets)
}

export async function getVacations(): Promise<VacationRequest[]> {
  return readJson("vacations.json", [])
}

export async function saveVacations(vacations: VacationRequest[]): Promise<void> {
  return writeJson("vacations.json", vacations)
}

export async function getTraining(): Promise<TrainingRecord[]> {
  return readJson("training.json", [])
}

export async function saveTraining(records: TrainingRecord[]): Promise<void> {
  return writeJson("training.json", records)
}

export async function getConfig(): Promise<DashboardConfig> {
  return readJson("config.json", {
    modules: ["Nota Fiscal Saída", "Emissão NF", "MDF-e", "Faturamento"],
    slaThresholdHours: 8,
    overloadThreshold: 10,
  })
}

export async function saveConfig(config: DashboardConfig): Promise<void> {
  return writeJson("config.json", config)
}
