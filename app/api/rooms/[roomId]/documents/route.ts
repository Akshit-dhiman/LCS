import { type NextRequest, NextResponse } from "next/server"
import { requireAuthSession } from "@/lib/auth/session"
import { createDocument, getUserRole } from "@/lib/database"

export async function POST(request: NextRequest, { params }: { params: { roomId: string } }) {
  try {
    const session = await requireAuthSession()
    const { roomId } = params
    const { filename, language = "javascript" } = await request.json()

    // Check if user has edit permissions
    const userRole = await getUserRole(session.user.id, roomId)
    if (!userRole || (userRole !== "owner" && userRole !== "editor")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    if (!filename) {
      return NextResponse.json({ error: "Filename is required" }, { status: 400 })
    }

    const document = await createDocument(roomId, filename, "", language)
    return NextResponse.json(document)
  } catch (error) {
    console.error("Error creating document:", error)
    return NextResponse.json({ error: "Failed to create document" }, { status: 500 })
  }
}
