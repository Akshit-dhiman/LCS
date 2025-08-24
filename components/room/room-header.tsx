import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { RoleBadge } from "@/components/permissions/role-badge"
import type { RoomWithMembers, Profile, UserRole } from "@/lib/types/database"
import { Settings, Share, Users } from "lucide-react"
import Link from "next/link"

interface RoomHeaderProps {
  room: RoomWithMembers
  currentUser: Profile
  userRole: UserRole
}

export function RoomHeader({ room, currentUser, userRole }: RoomHeaderProps) {
  const permissionContext = {
    userId: currentUser.id,
    roomId: room.id,
    userRole,
    isRoomOwner: room.owner_id === currentUser.id,
    isRoomPublic: room.is_public,
  }

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold">{room.name}</h1>
          <Badge variant="secondary">{room.language}</Badge>
          <RoleBadge role={userRole} />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Users className="h-4 w-4 mr-2" />
            {room.user_rooms.length}
          </Button>

          <PermissionGate permission="room:read" context={permissionContext}>
            <Button variant="ghost" size="sm">
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
          </PermissionGate>

          <PermissionGate permission="room:manage_settings" context={permissionContext}>
            <Button asChild variant="ghost" size="sm">
              <Link href={`/room/${room.id}/settings`}>
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Link>
            </Button>
          </PermissionGate>
        </div>
      </div>
    </header>
  )
}
