import { updateSession } from "@/lib/supabase/middleware"
import { checkPermission } from "@/lib/permissions/server"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export async function middleware(request: NextRequest) {
  // First, handle Supabase session
  const supabaseResponse = await updateSession(request)

  // Then check permissions for protected routes
  const { pathname } = request.nextUrl

  // Room-specific permission checks
  const roomMatch = pathname.match(/^\/room\/([^/]+)/)
  if (roomMatch) {
    const roomId = roomMatch[1]

    // Check if user can read the room
    const canRead = await checkPermission("room:read", roomId)
    if (!canRead) {
      const url = request.nextUrl.clone()
      url.pathname = "/dashboard"
      return NextResponse.redirect(url)
    }

    // Check settings page permissions
    if (pathname.includes("/settings")) {
      const canManageSettings = await checkPermission("room:manage_settings", roomId)
      if (!canManageSettings) {
        const url = request.nextUrl.clone()
        url.pathname = `/room/${roomId}`
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
