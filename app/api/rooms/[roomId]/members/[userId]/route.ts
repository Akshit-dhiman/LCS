import { type NextRequest, NextResponse } from "next/server"
import { requireAuthSession } from "@/lib/auth/session"
import { updateUserRole, removeUserFromRoom, getUserRole } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { roomId: string; userId: string } }) {
  try {
    const session = await requireAuthSession()
    const { roomId, userId } = params
    const { role } = await request.json()

    // Check if current user is owner
    const currentUserRole = await getUserRole(session.user.id, roomId)
    if (currentUserRole !== "owner") {
      return NextResponse.json({ error: "Only room owners can update member roles" }, { status: 403 })
    }

    // Don't allow changing owner role
    const targetUserRole = await getUserRole(userId, roomId)
    if (targetUserRole === "owner") {
      return NextResponse.json({ error: "Cannot change owner role" }, { status: 400 })
    }

    const updatedUserRoom = await updateUserRole(userId, roomId, role)
    return NextResponse.json(updatedUserRoom)
  } catch (error) {
    console.error("Error updating member role:", error)
    return NextResponse.json({ error: "Failed to update member role" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { roomId: string; userId: string } }) {
  try {
    const session = await requireAuthSession()
    const { roomId, userId } = params

    // Check if current user is owner
    const currentUserRole = await getUserRole(session.user.id, roomId)
    if (currentUserRole !== "owner") {
      return NextResponse.json({ error: "Only room owners can remove members" }, { status: 403 })
    }

    // Don't allow removing owner
    const targetUserRole = await getUserRole(userId, roomId)
    if (targetUserRole === "owner") {
      return NextResponse.json({ error: "Cannot remove room owner" }, { status: 400 })
    }

    await removeUserFromRoom(userId, roomId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error removing member:", error)
    return NextResponse.json({ error: "Failed to remove member" }, { status: 500 })
  }
}
