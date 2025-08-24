import { type NextRequest, NextResponse } from "next/server"
import { requirePermission } from "@/lib/permissions/server"
import { updateRoom } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { roomId: string } }) {
  try {
    const { roomId } = params
    const { name, description, language, isPublic } = await request.json()

    await requirePermission("room:manage_settings", roomId)

    const room = await updateRoom(roomId, {
      name,
      description,
      language,
      is_public: isPublic,
    })

    return NextResponse.json(room)
  } catch (error) {
    if (error instanceof Error && error.message.includes("Permission denied")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    console.error("Error updating room:", error)
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 })
  }
}
