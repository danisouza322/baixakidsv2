"use client"
import Link from "next/link"
import { BookOpen, LogIn, User } from "lucide-react"
import { useBookStore } from "@/store/bookStore"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import type { User as SupabaseUser } from "@supabase/supabase-js"

export default function Header() {
  const imageCount = useBookStore(s => s.images.length)
  const [user, setUser] = useState<SupabaseUser | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  return (
    <header style={{
      background: "var(--color-surface)",
      borderBottom: "2px solid var(--color-border)",
      position: "sticky",
      top: 0,
      zIndex: 50,
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    }}>
      <div className="container" style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between", height: "68px",
      }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: 40, height: 40, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <BookOpen size={20} color="white" />
          </div>
          <span style={{
            fontFamily: "Baloo 2, cursive", fontWeight: 800,
            fontSize: "1.4rem", color: "var(--color-primary)",
          }}>
            Baixa<span style={{ color: "var(--color-secondary)" }}>Kids</span>
          </span>
        </Link>

        {/* Nav */}
        <nav style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Link href="/meu-livro" style={{
            textDecoration: "none",
            padding: "8px 16px",
            borderRadius: "var(--radius-lg)",
            background: imageCount > 0 ? "var(--color-primary)" : "var(--color-surface-2)",
            color: imageCount > 0 ? "white" : "var(--color-text-muted)",
            fontWeight: 700, fontSize: "0.9rem",
            display: "flex", alignItems: "center", gap: "6px",
            transition: "all 0.2s",
          }}>
            <BookOpen size={16} />
            Meu Livro
            {imageCount > 0 && (
              <span style={{
                background: "white", color: "var(--color-primary)",
                borderRadius: "999px", padding: "1px 8px",
                fontSize: "0.8rem", fontWeight: 900,
              }}>
                {imageCount}
              </span>
            )}
          </Link>

          {user ? (
            <Link href="/admin" style={{
              color: "var(--color-text-muted)",
              display: "flex", alignItems: "center",
            }}>
              <User size={20} />
            </Link>
          ) : (
            <Link href="/login" style={{
              textDecoration: "none",
              display: "flex", alignItems: "center", gap: "6px",
              color: "var(--color-text-muted)", fontWeight: 600, fontSize: "0.9rem",
              padding: "8px 12px", borderRadius: "var(--radius-md)",
              border: "1.5px solid var(--color-border)", transition: "all 0.2s",
            }}>
              <LogIn size={16} /> Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
