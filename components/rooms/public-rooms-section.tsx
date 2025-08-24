"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Room } from "@/lib/types/database"
import { formatDistanceToNow } from "date-fns"
import { Globe } from "lucide-react"

interface PublicRoomsSectionProps {
  rooms: Room[]
  currentUserId: string
}

export function PublicRoomsSection({ rooms, currentUserId }: PublicRoomsSectionProps) {
  const [joiningRooms, setJoiningRooms] = useState<Set<string>>(new Set())
  const router = useRouter()

  const handleJoinRoom = async (roomId: string) => {
    setJoiningRooms((prev) => new Set(prev).add(roomId))

    try {
      const response = await fetch(`/api/rooms/${roomId}/join`, {
        method: "POST",
      })

      if (!response.ok) throw new Error("Failed to join room")

      router.push(`/room/${roomId}`)
    } catch (error) {
      console.error("Error joining room:", error)
    } finally {
      setJoiningRooms((prev) => {
        const next = new Set(prev)
        next.delete(roomId)
        return next
      })
    }
  }

  if (rooms.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No public rooms available</CardTitle>
          <CardDescription>Check back later or create your own public room</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <Card key={room.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="space-y-1">
              <CardTitle className="text-lg">{room.name}</CardTitle>
              <CardDescription className="line-clamp-2">{room.description || "No description"}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pb-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <div className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                Public
              </div>
            </div>
            <Badge variant="secondary">{room.language}</Badge>
          </CardContent>
          <CardFooter className="pt-3">
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-muted-foreground">
                Created {formatDistanceToNow(new Date(room.created_at), { addSuffix: true })}
              </span>
              <Button size="sm" onClick={() => handleJoinRoom(room.id)} disabled={joiningRooms.has(room.id)}>
                {joiningRooms.has(room.id) ? "Joining..." : "Join"}
              </Button>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
