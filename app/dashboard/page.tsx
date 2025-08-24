"use client"
import { requireAuthSession } from "@/lib/auth/session"
import { getUserRooms, getPublicRooms } from "@/lib/database"
import { CreateRoomDialog } from "@/components/rooms/create-room-dialog"
import { RoomCard } from "@/components/rooms/room-card"
import { PublicRoomsSection } from "@/components/rooms/public-rooms-section"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

export default async function DashboardPage() {
  const session = await requireAuthSession()

  let userRooms = []
  let publicRooms = []
  let hasError = false

  try {
    const [userRoomsData, publicRoomsData] = await Promise.all([getUserRooms(session.user.id), getPublicRooms()])
    userRooms = userRoomsData
    publicRooms = publicRoomsData
  } catch (error) {
    console.error("[v0] Dashboard data error:", error)
    hasError = true
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {session.profile.display_name}</h1>
          <p className="text-muted-foreground">Manage your coding rooms and collaborate with others</p>
        </div>
        <div className="flex items-center gap-4">
          <CreateRoomDialog />
          <Button asChild variant="outline">
            <Link href="/auth/login">Sign Out</Link>
          </Button>
        </div>
      </div>

      {hasError ? (
        <Card>
          <CardHeader>
            <CardTitle>Loading Error</CardTitle>
            <CardDescription>
              There was an issue loading your rooms. Please refresh the page or try again later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="my-rooms" className="space-y-6">
          <TabsList>
            <TabsTrigger value="my-rooms">My Rooms ({userRooms.length})</TabsTrigger>
            <TabsTrigger value="public-rooms">Public Rooms ({publicRooms.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="my-rooms" className="space-y-6">
            {userRooms.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {userRooms.map((room) => (
                  <RoomCard key={room.id} room={room} currentUserId={session.user.id} />
                ))}
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>No rooms yet</CardTitle>
                  <CardDescription>Create your first coding room to start collaborating</CardDescription>
                </CardHeader>
                <CardContent>
                  <CreateRoomDialog />
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="public-rooms">
            <PublicRoomsSection rooms={publicRooms} currentUserId={session.user.id} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
