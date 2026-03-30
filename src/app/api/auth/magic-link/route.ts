import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const email = formData.get("email")?.toString()
  const redirectTo = formData.get("redirectTo")?.toString() || "/"
  const supabase = await createClient()

  if (!email) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/login?message=${encodeURIComponent("E-mail obrigatório.")}`,
      { status: 302 }
    )
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback?next=${redirectTo}`,
    },
  })

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/login?message=${encodeURIComponent("Erro ao enviar magic link.")}`,
      { status: 302 }
    )
  }

  return NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_APP_URL}/login?message=${encodeURIComponent("✉️ Verifique seu e-mail! Enviamos um link mágico.")}`,
    { status: 302 }
  )
}
