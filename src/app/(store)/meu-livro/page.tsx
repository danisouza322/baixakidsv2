"use client"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useBookStore } from "@/store/bookStore"
import { Trash2, GripVertical, ArrowRight, BookOpen, AlertCircle } from "lucide-react"

const MIN_IMAGES = parseInt(process.env.NEXT_PUBLIC_MIN_IMAGES || "40")
const PRICE = parseFloat(process.env.NEXT_PUBLIC_BOOK_PRICE_CENTS || "2490") / 100
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ""

function getImageUrl(path: string) {
  if (path.startsWith("http")) return path
  return `${SUPABASE_URL}/storage/v1/object/public/images/${path}`
}

export default function MeuLivroPage() {
  const { images, removeImage, reorderImages, childName, childAge, customMessage,
    setChildName, setChildAge, setCustomMessage, isReady } = useBookStore()
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const ready = isReady()
  const remaining = Math.max(MIN_IMAGES - images.length, 0)

  function handleDragStart(i: number) { setDragIndex(i) }
  function handleDragOver(e: React.DragEvent, i: number) { e.preventDefault(); setOverIndex(i) }
  function handleDrop(i: number) {
    if (dragIndex === null || dragIndex === i) return
    const reordered = [...images]
    const [moved] = reordered.splice(dragIndex, 1)
    reordered.splice(i, 0, moved)
    reorderImages(reordered)
    setDragIndex(null); setOverIndex(null)
  }

  return (
    <div style={{ padding: "32px 0 40px" }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>📚</div>
          <h1 style={{ fontFamily: "Baloo 2, cursive", fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>
            Meu Livrinho
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem" }}>
            {images.length} imagem{images.length !== 1 ? "s" : ""} selecionada{images.length !== 1 ? "s" : ""}
            {remaining > 0 && <span style={{ color: "var(--color-primary)", fontWeight: 700 }}> · Adicione mais {remaining} para finalizar</span>}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr min(360px, 100%)", gap: 32, alignItems: "start" }}>
          {/* Left: Image List */}
          <div>
            {images.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "60px 20px",
                background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
                border: "2px dashed var(--color-border)",
              }}>
                <div style={{ fontSize: "3rem", marginBottom: 12 }}>🎨</div>
                <h3 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.3rem", marginBottom: 8 }}>
                  Seu livro está vazio
                </h3>
                <p style={{ color: "var(--color-text-muted)", marginBottom: 20 }}>
                  Volte à galeria e escolha os desenhos!
                </p>
                <Link href="/" style={{
                  textDecoration: "none", padding: "12px 28px",
                  borderRadius: "var(--radius-lg)", background: "var(--color-primary)",
                  color: "white", fontWeight: 700, fontSize: "0.95rem",
                }}>
                  Ver desenhos
                </Link>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 12 }}>
                {images.map((img, i) => (
                  <div
                    key={img.id}
                    draggable
                    onDragStart={() => handleDragStart(i)}
                    onDragOver={e => handleDragOver(e, i)}
                    onDrop={() => handleDrop(i)}
                    onDragEnd={() => { setDragIndex(null); setOverIndex(null) }}
                    style={{
                      background: "var(--color-surface)",
                      borderRadius: "var(--radius-sm)",
                      overflow: "hidden",
                      boxShadow: overIndex === i ? "0 0 0 3px var(--color-primary)" : "var(--shadow-card)",
                      opacity: dragIndex === i ? 0.5 : 1,
                      transition: "all 0.2s",
                      cursor: "grab",
                      position: "relative",
                    }}
                  >
                    <div style={{ position: "relative", aspectRatio: "3/4" }}>
                      <Image
                        src={getImageUrl(img.thumbnail_path || img.storage_path)}
                        alt={img.title}
                        fill
                        sizes="140px"
                        style={{ objectFit: "cover" }}
                      />
                      {/* Page number */}
                      <div style={{
                        position: "absolute", top: 4, left: 4,
                        background: "rgba(0,0,0,0.55)", color: "white",
                        borderRadius: "999px", padding: "1px 7px",
                        fontSize: "0.65rem", fontWeight: 700,
                      }}>
                        {i + 1}
                      </div>
                      {/* Remove */}
                      <button
                        onClick={() => removeImage(img.id)}
                        style={{
                          position: "absolute", top: 4, right: 4,
                          background: "rgba(255,107,107,0.9)", border: "none",
                          borderRadius: "50%", width: 24, height: 24,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={12} color="white" />
                      </button>
                      {/* Drag handle */}
                      <div style={{
                        position: "absolute", bottom: 4, right: 4,
                        color: "rgba(255,255,255,0.7)",
                      }}>
                        <GripVertical size={14} />
                      </div>
                    </div>
                    <div style={{ padding: "4px 6px" }}>
                      <p style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {img.title}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {images.length > 0 && remaining > 0 && (
              <div style={{
                marginTop: 16, padding: "12px 16px",
                background: "#FFF3CD", borderRadius: "var(--radius-md)",
                display: "flex", alignItems: "center", gap: 10,
                border: "1.5px solid #FFD666",
              }}>
                <AlertCircle size={18} color="#F59E0B" />
                <p style={{ fontSize: "0.85rem", color: "#92400E", fontWeight: 600 }}>
                  Adicione mais {remaining} imagem{remaining !== 1 ? "s" : ""} para atingir o mínimo de {MIN_IMAGES}.
                </p>
              </div>
            )}
          </div>

          {/* Right: Personalization + Order */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Personalization card */}
            <div style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
              padding: "24px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.2rem", fontWeight: 800, marginBottom: 4 }}>
                ✍️ Personalizar
              </h2>
              <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginBottom: 20 }}>
                Deixe o livro com a cara do seu filho!
              </p>

              <label style={labelStyle}>Nome da criança *</label>
              <input
                type="text"
                placeholder="Ex: Maria Luiza"
                value={childName}
                onChange={e => setChildName(e.target.value)}
                style={inputStyle}
              />

              <label style={labelStyle}>Idade (opcional)</label>
              <input
                type="number"
                placeholder="Ex: 5"
                value={childAge ?? ""}
                onChange={e => setChildAge(e.target.value ? parseInt(e.target.value) : undefined)}
                min={1} max={15}
                style={inputStyle}
              />

              <label style={labelStyle}>Mensagem especial (opcional)</label>
              <textarea
                placeholder="Ex: Com todo amor da mamãe! ❤️"
                value={customMessage}
                onChange={e => setCustomMessage(e.target.value)}
                rows={3}
                style={{ ...inputStyle, resize: "vertical", height: "auto" }}
              />

              {/* Preview */}
              {childName && (
                <div style={{
                  marginTop: 12, padding: "12px 16px",
                  background: "linear-gradient(135deg, #FFF3E0, #FFE8D6)",
                  borderRadius: "var(--radius-md)",
                  border: "1.5px dashed var(--color-orange)",
                  textAlign: "center",
                }}>
                  <BookOpen size={20} color="var(--color-orange)" style={{ marginBottom: 4 }} />
                  <p style={{ fontFamily: "Baloo 2, cursive", fontWeight: 800, fontSize: "1rem", color: "var(--color-text)" }}>
                    Livro de Colorir
                  </p>
                  <p style={{ fontFamily: "Baloo 2, cursive", fontWeight: 700, fontSize: "1.1rem", color: "var(--color-primary)" }}>
                    da {childName} 🌟
                  </p>
                  {childAge && <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>{childAge} anos</p>}
                </div>
              )}
            </div>

            {/* Order summary */}
            <div style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
              padding: "24px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.2rem", fontWeight: 800, marginBottom: 16 }}>
                🛒 Resumo do Pedido
              </h2>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>Livrinho impresso ({images.length} págs)</span>
                <span style={{ fontWeight: 700 }}>R$ {PRICE.toFixed(2).replace(".", ",")}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>Frete</span>
                <span style={{ color: "#22c55e", fontWeight: 700 }}>Calcular no checkout</span>
              </div>
              <div style={{ borderTop: "1.5px solid var(--color-border)", paddingTop: 12, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 800, fontSize: "1rem" }}>Total</span>
                <span style={{ fontWeight: 900, fontSize: "1.2rem", color: "var(--color-primary)" }}>
                  R$ {PRICE.toFixed(2).replace(".", ",")}
                </span>
              </div>

              <Link
                href={ready ? "/checkout" : "#"}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  marginTop: 16, padding: "14px", borderRadius: "var(--radius-lg)",
                  background: ready
                    ? "linear-gradient(135deg, var(--color-primary), var(--color-orange))"
                    : "#E5E7EB",
                  color: ready ? "white" : "#9CA3AF",
                  textDecoration: "none", fontWeight: 800, fontSize: "1rem",
                  boxShadow: ready ? "0 4px 20px rgba(255,107,107,0.35)" : "none",
                  transition: "all 0.2s",
                  pointerEvents: ready ? "auto" : "none",
                }}
              >
                {ready ? (
                  <>Finalizar Pedido <ArrowRight size={18} /></>
                ) : (
                  <>Mínimo {MIN_IMAGES} imagens ({images.length}/{MIN_IMAGES})</>
                )}
              </Link>

              {!childName && images.length >= MIN_IMAGES && (
                <p style={{ marginTop: 8, textAlign: "center", fontSize: "0.8rem", color: "var(--color-primary)", fontWeight: 600 }}>
                  ☝️ Adicione o nome da criança para continuar
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "0.82rem", fontWeight: 700,
  color: "var(--color-text)", marginBottom: 6,
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px",
  border: "1.5px solid var(--color-border)", borderRadius: "var(--radius-sm)",
  fontFamily: "Nunito, sans-serif", fontSize: "0.9rem",
  color: "var(--color-text)", background: "var(--color-bg)",
  outline: "none", marginBottom: 14, boxSizing: "border-box",
}
