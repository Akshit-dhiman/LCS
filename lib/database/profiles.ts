import { createClient } from "@/lib/supabase/server"
import type { Profile } from "@/lib/types/database"

export async function createProfile(userId: string, username: string, displayName: string): Promise<Profile> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      username,
      display_name: displayName,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single()

  if (error) {
    if (error.code === "PGRST116") return null // No rows returned
    throw error
  }
  return data
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, "username" | "display_name" | "avatar_url">>,
): Promise<Profile> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("profiles").select("*").eq("username", username).single()

  if (error) {
    if (error.code === "PGRST116") return null
    throw error
  }
  return data
}
