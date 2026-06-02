import { NextRequest, NextResponse } from "next/server"
import { getTickets } from "@/lib/sap/storage.server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const module = searchParams.get("module")
  const status = searchParams.get("status")
  const assignedTo = searchParams.get("assignedTo")
  const priority = searchParams.get("priority")
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  let tickets = await getTickets()

  if (module) tickets = tickets.filter((t) => t.module === module)
  if (status) tickets = tickets.filter((t) => t.status === status)
  if (assignedTo) tickets = tickets.filter((t) => t.assignedTo === assignedTo)
  if (priority) tickets = tickets.filter((t) => t.priority === priority)
  if (from) tickets = tickets.filter((t) => t.createdAt >= from)
  if (to) tickets = tickets.filter((t) => t.createdAt <= to + "T23:59:59Z")

  return NextResponse.json(tickets)
}
