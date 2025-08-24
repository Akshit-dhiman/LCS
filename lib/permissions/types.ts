export type Permission =
  | "room:read"
  | "room:write"
  | "room:delete"
  | "room:manage_members"
  | "room:manage_settings"
  | "document:read"
  | "document:write"
  | "document:create"
  | "document:delete"
  | "code:execute"
  | "room:join_public"

export type UserRole = "owner" | "editor" | "viewer"

export interface PermissionContext {
  userId: string
  roomId?: string
  documentId?: string
  userRole?: UserRole
  isRoomOwner?: boolean
  isRoomPublic?: boolean
}

export interface PermissionCheck {
  permission: Permission
  context: PermissionContext
}
