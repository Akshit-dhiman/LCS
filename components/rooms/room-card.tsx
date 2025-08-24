import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { RoomWithMembers } from "@/lib/types/database"
import { formatDistanceToNow } from "date-fns"
import { MoreHorizontal, Users, Lock, Globe } from "lucide-react"
import Link from "next/link"

interface RoomCardProps {
  room: RoomWithMembers
  currentUserId: string
}

export function RoomCard({ room, currentUserId }: RoomCardProps) {
  const userRole = room.user_rooms.find((ur) => ur.user_id === currentUserId)?.role
  const isOwner = userRole === "owner"
  const memberCount = room.user_rooms.length

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{room.name}</CardTitle>
            <CardDescription className="line-clamp-2">{room.description || "No description"}</CardDescription>
          </div>
          {isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/room/${room.id}/settings`}>Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Delete Room</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            {room.is_public ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
            {room.is_public ? "Public" : "Private"}
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {memberCount} {memberCount === 1 ? "member" : "members"}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{room.language}</Badge>
          <Badge variant="outline">{userRole}</Badge>
        </div>
      </CardContent>
      <CardFooter className="pt-3">
        <div className="flex items-center justify-between w-full">
          <span className="text-xs text-muted-foreground">
            Updated {formatDistanceToNow(new Date(room.updated_at), { addSuffix: true })}
          </span>
          <Button asChild size="sm">
            <Link href={`/room/${room.id}`}>Open</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
