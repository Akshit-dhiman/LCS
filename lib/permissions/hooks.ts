"use client"

import { useEffect, useState } from "react"
import { PermissionEngine } from "./rules"
import type { Permission, PermissionContext, UserRole } from "./types"

export function usePermissions(context: PermissionContext) {
  const [permissions, setPermissions] = useState<Record<Permission, boolean>>({} as Record<Permission, boolean>)

  useEffect(() => {
    const allPermissions = PermissionEngine.getAllPermissions()
    const permissionMap: Record<Permission, boolean> = {} as Record<Permission, boolean>

    allPermissions.forEach((permission) => {
      permissionMap[permission] = PermissionEngine.hasPermission(permission, context)
    })

    setPermissions(permissionMap)
  }, [context])

  const hasPermission = (permission: Permission): boolean => {
    return permissions[permission] || false
  }

  const hasAnyPermission = (permissionList: Permission[]): boolean => {
    return permissionList.some((permission) => hasPermission(permission))
  }

  const hasAllPermissions = (permissionList: Permission[]): boolean => {
    return permissionList.every((permission) => hasPermission(permission))
  }

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canRead: hasPermission("room:read"),
    canWrite: hasPermission("room:write"),
    canDelete: hasPermission("room:delete"),
    canManageMembers: hasPermission("room:manage_members"),
    canManageSettings: hasPermission("room:manage_settings"),
    canCreateDocument: hasPermission("document:create"),
    canWriteDocument: hasPermission("document:write"),
    canDeleteDocument: hasPermission("document:delete"),
    canExecuteCode: hasPermission("code:execute"),
  }
}

export function useRoomPermissions(roomId: string, userRole?: UserRole, isOwner?: boolean, isPublic?: boolean) {
  const context: PermissionContext = {
    userId: "current-user", // This would come from auth context in a real app
    roomId,
    userRole,
    isRoomOwner: isOwner,
    isRoomPublic: isPublic,
  }

  return usePermissions(context)
}
