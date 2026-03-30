"use client"
import { useState, useEffect, useCallback } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"
import ImageCard from "@/components/book/ImageCard"
import { createClient } from "@/lib/supabase/client"
import type { Image } from "@/types"

const CATEGORIES = ["Todos", "Animais", "Dinossauros", "Princesas", "Super-heróis", "Veículos", "Natureza", "Educativo"]
const AGE_GROUPS = ["Todos", "2-4 anos", "5-7 anos", "8-10 anos"]

export default function HomePage() {
  const [images, setImages] = useState<Image[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("Todos")
  const [ageGroup, setAgeGroup] = useState("Todos")
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const PAGE_SIZE = 24

  const fetchImages = useCallback(async (reset = false) => {
    setLoading(true)
    const supabase = createClient()
    const currentPage = reset ? 0 : page

    let query = supabase
      .from("images")
      .select("*")
      .eq("is_active", true)
      .range(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE - 1)
      .order("created_at", { ascending: false })

    if (search) query = query.ilike("title", `%${search}%`)
    if (category !== "Todos") query = query.eq("category", category)
    if (ageGroup !== "Todos") query = query.eq("age_group", ageGroup)

    const { data, error } = await query
    if (!error && data) {
      setImages(prev => reset ? data : [...prev, ...data])
      setHasMore(data.length === PAGE_SIZE)
      if (reset) setPage(0)
    }
    setLoading(false)
  }, [search, category, ageGroup, page])

  useEffect(() => {
    fetchImages(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, ageGroup])

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: "linear-gradient(135deg, #FFF3E0 0%, #FFE8D6 50%, #FFF9F0 100%)",
        padding: "48px 16px 32px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: -40, left: -40, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,107,107,0.08)" }} />
        <div style={{ position: "absolute", bottom: -60, right: -30, width: 220, height: 220, borderRadius: "50%", background: "rgba(78,205,196,0.08)" }} />

        <div className="container" style={{ position: "relative" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>🎨</div>
          <h1 style={{
            fontFamily: "Baloo 2, cursive",
            fontSize: "clamp(1.8rem, 5vw, 2.8rem)",
            fontWeight: 800,
            color: "var(--color-text)",
            marginBottom: 12,
            lineHeight: 1.2,
          }}>
            Monte o livrinho do seu filho 🌟
          </h1>
          <p style={{
            fontSize: "clamp(0.95rem, 2.5vw, 1.1rem)",
            color: "var(--color-text-muted)",
            maxWidth: 520,
            margin: "0 auto 24px",
            lineHeight: 1.6,
          }}>
            Escolha os desenhos favoritos, personalize com o nome dele e receba impresso em casa!
          </p>

          {/* Search */}
          <div style={{
            maxWidth: 480, margin: "0 auto",
            display: "flex", gap: 8, alignItems: "center",
          }}>
            <div style={{
              flex: 1, display: "flex", alignItems: "center",
              background: "white", borderRadius: "var(--radius-lg)",
              padding: "0 16px", gap: 10,
              boxShadow: "var(--shadow-card)",
              border: "2px solid var(--color-border)",
            }}>
              <Search size={18} color="var(--color-text-muted)" />
              <input
                type="text"
                placeholder="Buscar desenhos..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  border: "none", outline: "none", flex: 1,
                  fontFamily: "Nunito, sans-serif", fontSize: "0.95rem",
                  background: "transparent", padding: "14px 0",
                  color: "var(--color-text)",
                }}
              />
              {search && (
                <button onClick={() => setSearch("")} style={{ border: "none", background: "transparent", cursor: "pointer", display: "flex" }}>
                  <X size={16} color="var(--color-text-muted)" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section style={{ background: "var(--color-surface)", borderBottom: "1.5px solid var(--color-border)", padding: "12px 0" }}>
        <div className="container">
          {/* Categories */}
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  padding: "8px 18px", borderRadius: "999px", border: "none",
                  background: category === cat
                    ? "var(--color-primary)" : "var(--color-surface-2)",
                  color: category === cat ? "white" : "var(--color-text-muted)",
                  fontFamily: "Nunito, sans-serif",
                  fontWeight: 700, fontSize: "0.85rem",
                  cursor: "pointer", flexShrink: 0,
                  transition: "all 0.2s",
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Age filter */}
          <div style={{ display: "flex", gap: 8, marginTop: 8, overflowX: "auto", scrollbarWidth: "none" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
              <SlidersHorizontal size={14} /> Idade:
            </span>
            {AGE_GROUPS.map(ag => (
              <button
                key={ag}
                onClick={() => setAgeGroup(ag)}
                style={{
                  padding: "6px 14px", borderRadius: "999px",
                  border: `1.5px solid ${ageGroup === ag ? "var(--color-secondary)" : "var(--color-border)"}`,
                  background: ageGroup === ag ? "var(--color-secondary)" : "transparent",
                  color: ageGroup === ag ? "white" : "var(--color-text-muted)",
                  fontFamily: "Nunito, sans-serif",
                  fontWeight: 700, fontSize: "0.8rem",
                  cursor: "pointer", flexShrink: 0,
                  transition: "all 0.2s",
                }}
              >
                {ag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grid */}
      <section style={{ padding: "24px 0 40px" }}>
        <div className="container">
          {/* Results count */}
          {!loading && (
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: 16, fontWeight: 600 }}>
              {images.length} desenhos encontrados
            </p>
          )}

          {/* Empty state */}
          {!loading && images.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: "3rem", marginBottom: 12 }}>🔍</div>
              <h3 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.3rem", marginBottom: 8 }}>
                Nenhum desenho encontrado
              </h3>
              <p style={{ color: "var(--color-text-muted)" }}>Tente outros filtros ou termos de busca.</p>
            </div>
          )}

          {/* Image grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: "16px",
          }}>
            {images.map(image => (
              <ImageCard key={image.id} image={image} />
            ))}

            {/* Loading skeletons */}
            {loading && Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{
                borderRadius: "var(--radius-md)", overflow: "hidden",
                background: "var(--color-surface)", boxShadow: "var(--shadow-card)",
              }}>
                <div style={{
                  aspectRatio: "3/4",
                  background: "linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s infinite",
                }} />
                <div style={{ padding: "10px 12px" }}>
                  <div style={{ height: 14, background: "#f0f0f0", borderRadius: 8, width: "70%" }} />
                </div>
              </div>
            ))}
          </div>

          {/* Load more */}
          {hasMore && !loading && images.length > 0 && (
            <div style={{ textAlign: "center", marginTop: 32 }}>
              <button
                onClick={() => { setPage(p => p + 1); fetchImages() }}
                style={{
                  padding: "14px 40px", borderRadius: "var(--radius-lg)",
                  background: "var(--color-surface)", border: "2px solid var(--color-primary)",
                  color: "var(--color-primary)", fontFamily: "Nunito, sans-serif",
                  fontWeight: 800, fontSize: "1rem", cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                Carregar mais desenhos
              </button>
            </div>
          )}
        </div>
      </section>

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  )
}
