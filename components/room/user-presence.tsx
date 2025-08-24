"use client"

import { useEffect, useState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Profile } from "@/lib/types/database"

interface UserPresenceProps {
  roomId: string
  currentUser: Profile
}

interface PresenceUser {
  id: string
  profile: Profile
  cursor?: { line: number; column: number }
  lastSeen: number
}

export function UserPresence({ roomId, currentUser }: UserPresenceProps) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([])

  useEffect(() => {
    // Simulate real-time presence - in a real app, this would use WebSockets
    const mockUsers: PresenceUser[] = [
      {
        id: currentUser.id,
        profile: currentUser,
        lastSeen: Date.now(),
      },
    ]
    setOnlineUsers(mockUsers)
  }, [currentUser, roomId])

  if (onlineUsers.length === 0) return null

  return (
    <div className="border-b bg-muted/5 px-4 py-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Online:</span>
        <div className="flex items-center gap-1">
          {onlineUsers.slice(0, 8).map((user) => (
            <div key={user.id} className="relative">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {user.profile.display_name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border border-background" />
            </div>
          ))}
          {onlineUsers.length > 8 && (
            <span className="text-xs text-muted-foreground ml-1">+{onlineUsers.length - 8}</span>
          )}
        </div>
      </div>
    </div>
  )
}
