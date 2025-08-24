import { redirect } from "next/navigation"
import { requireAuthSession } from "@/lib/auth/session"
import { getRoomWithMembers, getUserRole, getRoomDocuments } from "@/lib/database"
import { CollaborativeEditor } from "@/components/editor/collaborative-editor"
import { RoomHeader } from "@/components/room/room-header"
import { RoomSidebar } from "@/components/room/room-sidebar"
import { UserPresence } from "@/components/room/user-presence"

interface RoomPageProps {
  params: { roomId: string }
}

export default async function RoomPage({ params }: RoomPageProps) {
  try {
    const session = await requireAuthSession()
    const room = await getRoomWithMembers(params.roomId)
    const userRole = await getUserRole(session.user.id, params.roomId)
    const documents = await getRoomDocuments(params.roomId)

    if (!room || !userRole) {
      redirect("/dashboard")
    }

    return (
      <div className="flex h-screen bg-background">
        {/* Sidebar */}
        <RoomSidebar room={room} documents={documents} currentUserId={session.user.id} userRole={userRole} />

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <RoomHeader room={room} currentUser={session.profile} userRole={userRole} />

          {/* User Presence */}
          <UserPresence roomId={params.roomId} currentUser={session.profile} />

          {/* Editor */}
          <div className="flex-1">
            <CollaborativeEditor
              roomId={params.roomId}
              documents={documents}
              currentUser={session.profile}
              userRole={userRole}
            />
          </div>
        </div>
      </div>
    )
  } catch (error) {
    redirect("/auth/login")
  }
}
