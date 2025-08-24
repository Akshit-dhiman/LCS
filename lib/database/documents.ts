import { createClient } from "@/lib/supabase/server"
import type { Document, DocumentWithRoom } from "@/lib/types/database"

export async function createDocument(
  roomId: string,
  filename: string,
  content = "",
  language = "javascript",
): Promise<Document> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("documents")
    .insert({
      room_id: roomId,
      filename,
      content,
      language,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getDocument(documentId: string): Promise<Document | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("documents").select("*").eq("id", documentId).single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}

export async function getDocumentWithRoom(documentId: string): Promise<DocumentWithRoom | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("documents")
    .select(`
      *,
      rooms (*)
    `)
    .eq("id", documentId)
    .single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}

export async function getRoomDocuments(roomId: string): Promise<Document[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true })

  if (error) throw error
  return data || []
}

export async function updateDocument(
  documentId: string,
  updates: Partial<Pick<Document, "filename" | "content" | "language">>,
): Promise<Document> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("documents")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", documentId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteDocument(documentId: string): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase.from("documents").delete().eq("id", documentId)

  if (error) throw error
}

export async function getDocumentByFilename(roomId: string, filename: string): Promise<Document | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("room_id", roomId)
    .eq("filename", filename)
    .single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}
