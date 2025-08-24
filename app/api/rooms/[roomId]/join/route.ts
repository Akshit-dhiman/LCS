import { type NextRequest, NextResponse } from "next/server"
import { requireAuthSession } from "@/lib/auth/session"
import { addUserToRoom, isUserInRoom, getRoom } from "@/lib/database"

export async function POST(request: NextRequest, { params }: { params: { roomId: string } }) {
  try {
    const session = await requireAuthSession()
    const { roomId } = params

    // Check if room exists and is public
    const room = await getRoom(roomId)
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    if (!room.is_public) {
      return NextResponse.json({ error: "Room is not public" }, { status: 403 })
    }

    // Check if user is already in room
    const alreadyInRoom = await isUserInRoom(session.user.id, roomId)
    if (alreadyInRoom) {
      return NextResponse.json({ error: "Already in room" }, { status: 400 })
    }

    // Add user to room as viewer
    await addUserToRoom(session.user.id, roomId, "viewer")

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error joining room:", error)
    return NextResponse.json({ error: "Failed to join room" }, { status: 500 })
  }
}
