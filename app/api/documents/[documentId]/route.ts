import { type NextRequest, NextResponse } from "next/server"
import { requireAuthSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/permissions/server"
import { updateDocument, getDocumentWithRoom } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { documentId: string } }) {
  try {
    await requireAuthSession()
    const { documentId } = params
    const { content, filename, language } = await request.json()

    // Get document with room info
    const documentWithRoom = await getDocumentWithRoom(documentId)
    if (!documentWithRoom) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    await requirePermission("document:write", documentWithRoom.room_id, documentId)

    const updates: any = {}
    if (content !== undefined) updates.content = content
    if (filename !== undefined) updates.filename = filename
    if (language !== undefined) updates.language = language

    const document = await updateDocument(documentId, updates)
    return NextResponse.json(document)
  } catch (error) {
    if (error instanceof Error && error.message.includes("Permission denied")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    console.error("Error updating document:", error)
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 })
  }
}
