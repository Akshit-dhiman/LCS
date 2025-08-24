import { createClient } from "@/lib/supabase/server"
import { getProfile, createProfile } from "@/lib/database/profiles"
import type { User } from "@supabase/supabase-js"
import type { Profile } from "@/lib/types/database"

export interface AuthSession {
  user: User
  profile: Profile
}

export async function getAuthSession(): Promise<AuthSession | null> {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) return null

  try {
    let profile = await getProfile(user.id)

    // If profile doesn't exist, create one with fallback values
    if (!profile) {
      const username = user.email?.split("@")[0] || `user_${user.id.slice(0, 8)}`
      const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "User"

      profile = await createProfile(user.id, username, displayName)
    }

    return { user, profile }
  } catch (error) {
    console.error("[v0] Profile error:", error)
    // Return session with minimal profile data as fallback
    return {
      user,
      profile: {
        id: user.id,
        username: user.email?.split("@")[0] || "user",
        display_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    }
  }
}

export async function requireAuthSession(): Promise<AuthSession> {
  const session = await getAuthSession()
  if (!session) {
    throw new Error("Authentication required")
  }
  return session
}
