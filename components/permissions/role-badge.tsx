import { Badge } from "@/components/ui/badge"
import type { UserRole } from "@/lib/permissions/types"
import { Crown, Edit, Eye } from "lucide-react"

interface RoleBadgeProps {
  role: UserRole
  showIcon?: boolean
}

export function RoleBadge({ role, showIcon = true }: RoleBadgeProps) {
  const getRoleConfig = (role: UserRole) => {
    switch (role) {
      case "owner":
        return {
          label: "Owner",
          variant: "default" as const,
          icon: Crown,
          className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
        }
      case "editor":
        return {
          label: "Editor",
          variant: "secondary" as const,
          icon: Edit,
          className: "bg-blue-100 text-blue-800 hover:bg-blue-200",
        }
      case "viewer":
        return {
          label: "Viewer",
          variant: "outline" as const,
          icon: Eye,
          className: "bg-gray-100 text-gray-800 hover:bg-gray-200",
        }
    }
  }

  const config = getRoleConfig(role)
  const Icon = config.icon

  return (
    <Badge variant={config.variant} className={config.className}>
      {showIcon && <Icon className="h-3 w-3 mr-1" />}
      {config.label}
    </Badge>
  )
}
