import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { LogIn, BookOpen } from "lucide-react"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; message?: string }>
}) {
  const { redirect: redirectTo, message } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect(redirectTo || "/")

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #FFF3E0 0%, #FFE8D6 50%, #FFF9F0 100%)",
      padding: "20px",
    }}>
      <div style={{
        background: "white", borderRadius: "var(--radius-xl)",
        padding: "40px 36px", width: "100%", maxWidth: 420,
        boxShadow: "var(--shadow-hover)",
        border: "1.5px solid var(--color-border)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            width: 60, height: 60, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 12px",
          }}>
            <BookOpen size={28} color="white" />
          </div>
          <h1 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.8rem", fontWeight: 800, color: "var(--color-primary)" }}>
            Baixa<span style={{ color: "var(--color-secondary)" }}>Kids</span>
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", marginTop: 4 }}>
            Entre para finalizar seu livrinho! 🎨
          </p>
        </div>

        {message && (
          <div style={{
            background: "#FEF3C7", border: "1.5px solid #F59E0B",
            borderRadius: "var(--radius-sm)", padding: "10px 14px",
            marginBottom: 20, fontSize: "0.85rem", color: "#92400E",
          }}>
            {decodeURIComponent(message)}
          </div>
        )}

        {/* Google */}
        <form action="/api/auth/google" method="POST">
          <input type="hidden" name="redirectTo" value={redirectTo || "/"} />
          <button type="submit" style={{
            width: "100%", padding: "13px 20px",
            border: "2px solid var(--color-border)", borderRadius: "var(--radius-md)",
            background: "white", cursor: "pointer",
            fontFamily: "Nunito, sans-serif", fontWeight: 700, fontSize: "0.95rem",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            transition: "all 0.2s", color: "var(--color-text)",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continuar com Google
          </button>
        </form>

        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          margin: "20px 0", color: "var(--color-text-muted)", fontSize: "0.85rem",
        }}>
          <div style={{ flex: 1, height: 1, background: "var(--color-border)" }} />
          ou
          <div style={{ flex: 1, height: 1, background: "var(--color-border)" }} />
        </div>

        {/* Magic Link */}
        <form action="/api/auth/magic-link" method="POST">
          <input type="hidden" name="redirectTo" value={redirectTo || "/"} />
          <label style={{ display: "block", fontWeight: 700, fontSize: "0.85rem", marginBottom: 6 }}>
            Seu e-mail
          </label>
          <input
            name="email"
            type="email"
            required
            placeholder="seu@email.com"
            style={{
              width: "100%", padding: "11px 14px", boxSizing: "border-box",
              border: "1.5px solid var(--color-border)", borderRadius: "var(--radius-sm)",
              fontFamily: "Nunito, sans-serif", fontSize: "0.9rem",
              color: "var(--color-text)", background: "var(--color-bg)",
              outline: "none", marginBottom: 12,
            }}
          />
          <button type="submit" style={{
            width: "100%", padding: "13px",
            border: "none", borderRadius: "var(--radius-md)",
            background: "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
            color: "white", fontFamily: "Nunito, sans-serif",
            fontWeight: 800, fontSize: "0.95rem", cursor: "pointer",
            boxShadow: "0 4px 16px rgba(255,107,107,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            transition: "all 0.2s",
          }}>
            <LogIn size={18} /> Enviar magic link
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 20, fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
          Vamos enviar um link mágico para seu e-mail 🪄
        </p>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Link href="/" style={{ fontSize: "0.82rem", color: "var(--color-primary)", fontWeight: 600 }}>
            ← Voltar à galeria
          </Link>
        </div>
      </div>
    </div>
  )
}
