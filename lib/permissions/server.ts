"use server";
import "server-only";


import { requireAuthSession } from "@/lib/auth/session"
import { getUserRole, getRoom } from "@/lib/database"
import { PermissionEngine } from "./rules"
import type { Permission, PermissionContext } from "./types"

export async function checkPermission(permission: Permission, roomId?: string, documentId?: string): Promise<boolean> {
  try {
    const session = await requireAuthSession()

    let context: PermissionContext = {
      userId: session.user.id,
    }

    if (roomId) {
      const [userRole, room] = await Promise.all([getUserRole(session.user.id, roomId), getRoom(roomId)])

      context = {
        ...context,
        roomId,
        userRole: userRole || undefined,
        isRoomOwner: room?.owner_id === session.user.id,
        isRoomPublic: room?.is_public || false,
      }
    }

    if (documentId) {
      context.documentId = documentId
    }

    return PermissionEngine.hasPermission(permission, context)
  } catch (error) {
    return false
  }
}

export async function requirePermission(permission: Permission, roomId?: string, documentId?: string): Promise<void> {
  const hasPermission = await checkPermission(permission, roomId, documentId)

  if (!hasPermission) {
    throw new Error(`Permission denied: ${permission}`)
  }
}

export async function getPermissionContext(roomId?: string): Promise<PermissionContext | null> {
  try {
    const session = await requireAuthSession()

    let context: PermissionContext = {
      userId: session.user.id,
    }

    if (roomId) {
      const [userRole, room] = await Promise.all([getUserRole(session.user.id, roomId), getRoom(roomId)])

      context = {
        ...context,
        roomId,
        userRole: userRole || undefined,
        isRoomOwner: room?.owner_id === session.user.id,
        isRoomPublic: room?.is_public || false,
      }
    }

    return context
  } catch (error) {
    return null
  }
}
