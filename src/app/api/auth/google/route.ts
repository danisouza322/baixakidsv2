import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const redirectTo = formData.get("redirectTo")?.toString() || "/"
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback?next=${redirectTo}`,
    },
  })

  if (error || !data.url) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/login?message=${encodeURIComponent("Erro ao entrar com Google.")}`,
      { status: 302 }
    )
  }

  return NextResponse.redirect(data.url, { status: 302 })
}
