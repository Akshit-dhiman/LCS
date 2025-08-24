import { type NextRequest, NextResponse } from "next/server"
import { requireAuthSession } from "@/lib/auth/session"
import { createRoom } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuthSession()
    const { name, description, language, isPublic } = await request.json()

    if (!name || !language) {
      return NextResponse.json({ error: "Name and language are required" }, { status: 400 })
    }

    const room = await createRoom(name, description, language, isPublic, session.user.id)

    return NextResponse.json(room)
  } catch (error) {
    console.error("Error creating room:", error)
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 })
  }
}
