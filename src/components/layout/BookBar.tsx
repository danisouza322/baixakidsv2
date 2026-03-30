"use client"
import Link from "next/link"
import { useBookStore } from "@/store/bookStore"
import { BookOpen, ChevronRight, Star } from "lucide-react"

const MIN_IMAGES = parseInt(process.env.NEXT_PUBLIC_MIN_IMAGES || "40")

export default function BookBar() {
  const { images, isReady } = useBookStore()
  const count = images.length
  const progress = Math.min((count / MIN_IMAGES) * 100, 100)
  const remaining = Math.max(MIN_IMAGES - count, 0)

  if (count === 0) return null

  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0,
      background: "var(--color-surface)",
      borderTop: "2px solid var(--color-border)",
      boxShadow: "var(--shadow-float)",
      zIndex: 40,
      padding: "12px 16px",
    }}>
      <div className="container" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* Icon + Count */}
        <div style={{
          width: 44, height: 44, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, position: "relative",
        }}>
          <BookOpen size={20} color="white" />
          <span style={{
            position: "absolute", top: -6, right: -6,
            background: "var(--color-accent)", color: "#333",
            borderRadius: "999px", padding: "1px 6px",
            fontSize: "0.7rem", fontWeight: 900,
            border: "2px solid white", minWidth: 20, textAlign: "center",
          }}>{count}</span>
        </div>

        {/* Progress */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--color-text)" }}>
              Meu Livrinho
            </span>
            <span style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>
              {remaining > 0 ? `Faltam ${remaining} imagens` : <span style={{ color: "#22c55e", fontWeight: 700 }}>✓ Pronto para pedir!</span>}
            </span>
          </div>
          <div style={{ background: "var(--color-border)", borderRadius: "999px", height: 8, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: "999px",
              width: `${progress}%`,
              background: progress >= 100
                ? "linear-gradient(90deg, #22c55e, #16a34a)"
                : "linear-gradient(90deg, var(--color-primary), var(--color-orange))",
              transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)",
            }} />
          </div>
        </div>

        {/* CTA */}
        <Link href="/meu-livro" style={{
          textDecoration: "none",
          padding: "10px 20px",
          borderRadius: "var(--radius-lg)",
          background: isReady()
            ? "linear-gradient(135deg, #22c55e, #16a34a)"
            : "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
          color: "white",
          fontWeight: 800,
          fontSize: "0.9rem",
          display: "flex", alignItems: "center", gap: "6px",
          flexShrink: 0,
          boxShadow: "0 4px 16px rgba(255,107,107,0.35)",
          transition: "all 0.2s",
        }}>
          {isReady() ? <><Star size={16} /> Finalizar</> : <>Ver livro <ChevronRight size={16} /></>}
        </Link>
      </div>
    </div>
  )
}
