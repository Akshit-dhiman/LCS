import type { Permission, UserRole, PermissionContext } from "./types"

// Define what permissions each role has
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  owner: [
    "room:read",
    "room:write",
    "room:delete",
    "room:manage_members",
    "room:manage_settings",
    "document:read",
    "document:write",
    "document:create",
    "document:delete",
    "code:execute",
    "room:join_public",
  ],
  editor: [
    "room:read",
    "room:write",
    "document:read",
    "document:write",
    "document:create",
    "code:execute",
    "room:join_public",
  ],
  viewer: ["room:read", "document:read", "room:join_public"],
}

export class PermissionEngine {
  static hasPermission(permission: Permission, context: PermissionContext): boolean {
    const { userRole, isRoomOwner, isRoomPublic } = context

    // No role means no permissions (except for public room joining)
    if (!userRole) {
      return permission === "room:join_public" && isRoomPublic === true
    }

    // Room owners always have all permissions for their rooms
    if (isRoomOwner) {
      return true
    }

    // Check role-based permissions
    const rolePermissions = ROLE_PERMISSIONS[userRole] || []
    return rolePermissions.includes(permission)
  }

  static canReadRoom(context: PermissionContext): boolean {
    return this.hasPermission("room:read", context)
  }

  static canWriteRoom(context: PermissionContext): boolean {
    return this.hasPermission("room:write", context)
  }

  static canDeleteRoom(context: PermissionContext): boolean {
    return this.hasPermission("room:delete", context)
  }

  static canManageMembers(context: PermissionContext): boolean {
    return this.hasPermission("room:manage_members", context)
  }

  static canManageSettings(context: PermissionContext): boolean {
    return this.hasPermission("room:manage_settings", context)
  }

  static canReadDocument(context: PermissionContext): boolean {
    return this.hasPermission("document:read", context)
  }

  static canWriteDocument(context: PermissionContext): boolean {
    return this.hasPermission("document:write", context)
  }

  static canCreateDocument(context: PermissionContext): boolean {
    return this.hasPermission("document:create", context)
  }

  static canDeleteDocument(context: PermissionContext): boolean {
    return this.hasPermission("document:delete", context)
  }

  static canExecuteCode(context: PermissionContext): boolean {
    return this.hasPermission("code:execute", context)
  }

  static canJoinPublicRoom(context: PermissionContext): boolean {
    return this.hasPermission("room:join_public", context)
  }

  static getRolePermissions(role: UserRole): Permission[] {
    return ROLE_PERMISSIONS[role] || []
  }

  static getAllPermissions(): Permission[] {
    return Object.values(ROLE_PERMISSIONS).flat()
  }
}
