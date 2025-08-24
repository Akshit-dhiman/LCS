import { createClient } from "@/lib/supabase/server"
import type { UserRoom, UserRole } from "@/lib/types/database"

export async function addUserToRoom(userId: string, roomId: string, role: UserRole): Promise<UserRoom> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("user_rooms")
    .insert({
      user_id: userId,
      room_id: roomId,
      role,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function removeUserFromRoom(userId: string, roomId: string): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase.from("user_rooms").delete().eq("user_id", userId).eq("room_id", roomId)

  if (error) throw error
}

export async function updateUserRole(userId: string, roomId: string, role: UserRole): Promise<UserRoom> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("user_rooms")
    .update({ role })
    .eq("user_id", userId)
    .eq("room_id", roomId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserRole(userId: string, roomId: string): Promise<UserRole | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("user_rooms")
    .select("role")
    .eq("user_id", userId)
    .eq("room_id", roomId)
    .single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data.role
}

export async function getRoomMembers(roomId: string): Promise<(UserRoom & { profiles: any })[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("user_rooms")
    .select(`
      *,
      profiles (*)
    `)
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true })

  if (error) throw error
  return data || []
}

export async function isUserInRoom(userId: string, roomId: string): Promise<boolean> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("user_rooms")
    .select("id")
    .eq("user_id", userId)
    .eq("room_id", roomId)
    .single()

  if (error) {
    if (error.code === "PGRST116") return false
    throw error
  }
  return !!data
}
