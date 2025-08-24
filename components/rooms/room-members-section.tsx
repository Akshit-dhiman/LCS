"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { RoomWithMembers } from "@/lib/types/database"
import { formatDistanceToNow } from "date-fns"
import { MoreHorizontal, Crown } from "lucide-react"

interface RoomMembersSectionProps {
  room: RoomWithMembers
  currentUserId: string
}

export function RoomMembersSection({ room, currentUserId }: RoomMembersSectionProps) {
  const [loadingActions, setLoadingActions] = useState<Set<string>>(new Set())
  const router = useRouter()

  const handleRoleChange = async (userId: string, newRole: string) => {
    setLoadingActions((prev) => new Set(prev).add(userId))

    try {
      const response = await fetch(`/api/rooms/${room.id}/members/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      })

      if (!response.ok) throw new Error("Failed to update role")

      router.refresh()
    } catch (error) {
      console.error("Error updating role:", error)
    } finally {
      setLoadingActions((prev) => {
        const next = new Set(prev)
        next.delete(userId)
        return next
      })
    }
  }

  const handleRemoveMember = async (userId: string) => {
    setLoadingActions((prev) => new Set(prev).add(userId))

    try {
      const response = await fetch(`/api/rooms/${room.id}/members/${userId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to remove member")

      router.refresh()
    } catch (error) {
      console.error("Error removing member:", error)
    } finally {
      setLoadingActions((prev) => {
        const next = new Set(prev)
        next.delete(userId)
        return next
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Room Members</CardTitle>
        <CardDescription>Manage who has access to this room and their permissions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {room.user_rooms.map((userRoom) => (
            <div key={userRoom.user_id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{userRoom.profiles.display_name?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{userRoom.profiles.display_name}</span>
                    {userRoom.role === "owner" && <Crown className="h-4 w-4 text-yellow-500" />}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>@{userRoom.profiles.username}</span>
                    <span>•</span>
                    <span>Joined {formatDistanceToNow(new Date(userRoom.joined_at), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={userRoom.role === "owner" ? "default" : "secondary"}>{userRoom.role}</Badge>
                {userRoom.user_id !== currentUserId && userRoom.role !== "owner" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" disabled={loadingActions.has(userRoom.user_id)}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleRoleChange(userRoom.user_id, "editor")}>
                        Make Editor
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleRoleChange(userRoom.user_id, "viewer")}>
                        Make Viewer
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleRemoveMember(userRoom.user_id)}
                      >
                        Remove Member
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
