import { redirect } from "next/navigation"
import { requireAuthSession } from "@/lib/auth/session"
import { getRoomWithMembers, getUserRole } from "@/lib/database"
import { RoomSettingsForm } from "@/components/rooms/room-settings-form"
import { RoomMembersSection } from "@/components/rooms/room-members-section"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RoomSettingsPageProps {
  params: { roomId: string }
}

export default async function RoomSettingsPage({ params }: RoomSettingsPageProps) {
  try {
    const session = await requireAuthSession()
    const room = await getRoomWithMembers(params.roomId)
    const userRole = await getUserRole(session.user.id, params.roomId)

    if (!room || !userRole) {
      redirect("/dashboard")
    }

    if (userRole !== "owner") {
      redirect(`/room/${params.roomId}`)
    }

    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/room/${params.roomId}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Room
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{room.name} Settings</h1>
            <p className="text-muted-foreground">Manage your room configuration and members</p>
          </div>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="members">Members ({room.user_rooms.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>Room Settings</CardTitle>
                <CardDescription>Update your room name, description, and visibility</CardDescription>
              </CardHeader>
              <CardContent>
                <RoomSettingsForm room={room} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="members">
            <RoomMembersSection room={room} currentUserId={session.user.id} />
          </TabsContent>
        </Tabs>
      </div>
    )
  } catch (error) {
    redirect("/auth/login")
  }
}
