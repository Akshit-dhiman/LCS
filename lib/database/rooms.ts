import { createClient } from "@/lib/supabase/server"
import type { Room, RoomWithMembers } from "@/lib/types/database"

export async function createRoom(
  name: string,
  description: string | null,
  language: string,
  isPublic: boolean,
  ownerId: string,
): Promise<Room> {
  const supabase = await createClient()

  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .insert({
      name,
      description,
      language,
      is_public: isPublic,
      owner_id: ownerId,
    })
    .select()
    .single()

  if (roomError) throw roomError

  // Create owner entry in user_rooms
  const { error: userRoomError } = await supabase.from("user_rooms").insert({
    user_id: ownerId,
    room_id: room.id,
    role: "owner",
  })

  if (userRoomError) throw userRoomError

  return room
}

export async function getRoom(roomId: string): Promise<Room | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("rooms").select("*").eq("id", roomId).single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}

export async function getRoomWithMembers(roomId: string): Promise<RoomWithMembers | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("rooms")
    .select(`
      *,
      user_rooms (
        *,
        profiles (*)
      )
    `)
    .eq("id", roomId)
    .single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}

export async function getUserRooms(userId: string): Promise<RoomWithMembers[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("rooms")
    .select(`
      *,
      user_rooms!inner (
        *,
        profiles (*)
      )
    `)
    .eq("user_rooms.user_id", userId)
    .order("updated_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function getPublicRooms(): Promise<Room[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateRoom(
  roomId: string,
  updates: Partial<Pick<Room, "name" | "description" | "language" | "is_public">>,
): Promise<Room> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("rooms")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", roomId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteRoom(roomId: string): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase.from("rooms").delete().eq("id", roomId)

  if (error) throw error
}
