"use client"

import type { ReactNode } from "react"
import { usePermissions } from "@/lib/permissions/hooks"
import type { Permission, PermissionContext } from "@/lib/permissions/types"

interface PermissionGateProps {
  permission: Permission | Permission[]
  context: PermissionContext
  children: ReactNode
  fallback?: ReactNode
  requireAll?: boolean
}

export function PermissionGate({
  permission,
  context,
  children,
  fallback = null,
  requireAll = false,
}: PermissionGateProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions(context)

  let hasAccess = false

  if (Array.isArray(permission)) {
    hasAccess = requireAll ? hasAllPermissions(permission) : hasAnyPermission(permission)
  } else {
    hasAccess = hasPermission(permission)
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>
}
