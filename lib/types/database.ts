export interface Profile {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Room {
  id: string
  name: string
  description: string | null
  language: string
  is_public: boolean
  owner_id: string
  created_at: string
  updated_at: string
}

export interface UserRoom {
  id: string
  user_id: string
  room_id: string
  role: "owner" | "editor" | "viewer"
  joined_at: string
}

export interface Document {
  id: string
  room_id: string
  filename: string
  content: string
  language: string
  created_at: string
  updated_at: string
}

export interface RoomWithMembers extends Room {
  user_rooms: (UserRoom & {
    profiles: Profile
  })[]
}

export interface DocumentWithRoom extends Document {
  rooms: Room
}

export type UserRole = "owner" | "editor" | "viewer"
