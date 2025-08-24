"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import type { RoomWithMembers, Document, UserRole } from "@/lib/types/database"
import { FileText, Plus, Folder } from "lucide-react"

interface RoomSidebarProps {
  room: RoomWithMembers
  documents: Document[]
  currentUserId: string
  userRole: UserRole
}

export function RoomSidebar({ room, documents, currentUserId, userRole }: RoomSidebarProps) {
  const [selectedDocument, setSelectedDocument] = useState<string | null>(documents[0]?.id || null)
  const [isCreatingFile, setIsCreatingFile] = useState(false)
  const [newFileName, setNewFileName] = useState("")

  const canEdit = userRole === "owner" || userRole === "editor"

  const handleCreateFile = async () => {
    if (!newFileName.trim() || !canEdit) return

    try {
      const response = await fetch(`/api/rooms/${room.id}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: newFileName,
          language: room.language,
        }),
      })

      if (response.ok) {
        setNewFileName("")
        setIsCreatingFile(false)
        // Refresh the page to show new document
        window.location.reload()
      }
    } catch (error) {
      console.error("Error creating document:", error)
    }
  }

  return (
    <div className="w-64 border-r bg-muted/10">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Files
          </h2>
          {canEdit && (
            <Button variant="ghost" size="sm" onClick={() => setIsCreatingFile(true)}>
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>

        {isCreatingFile && (
          <div className="mb-4 space-y-2">
            <Input
              placeholder="filename.js"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFile()
                if (e.key === "Escape") {
                  setIsCreatingFile(false)
                  setNewFileName("")
                }
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleCreateFile}>
                Create
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsCreatingFile(false)
                  setNewFileName("")
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="space-y-1">
            {documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => setSelectedDocument(doc.id)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors ${
                  selectedDocument === doc.id ? "bg-accent text-accent-foreground" : ""
                }`}
              >
                <FileText className="h-4 w-4" />
                <span className="truncate">{doc.filename}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      <div className="p-4">
        <h3 className="text-sm font-semibold mb-2">Room Members</h3>
        <div className="space-y-2">
          {room.user_rooms.slice(0, 5).map((userRoom) => (
            <div key={userRoom.user_id} className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="truncate">{userRoom.profiles.display_name}</span>
            </div>
          ))}
          {room.user_rooms.length > 5 && (
            <div className="text-xs text-muted-foreground">+{room.user_rooms.length - 5} more</div>
          )}
        </div>
      </div>
    </div>
  )
}
