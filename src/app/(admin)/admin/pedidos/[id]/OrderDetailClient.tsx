"use client"
import { useState } from "react"
import Image from "next/image"
import { Download, Loader2, Package, ArrowLeft, Check } from "lucide-react"
import Link from "next/link"

const STATUS_OPTIONS = ["pending", "paid", "production", "shipped", "delivered"]
const STATUS_LABELS: Record<string, string> = {
  pending: "Aguardando pagamento",
  paid: "Pago",
  production: "Em produção",
  shipped: "Enviado",
  delivered: "Entregue",
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ""

function getImageUrl(path: string) {
  if (path.startsWith("http")) return path
  return `${SUPABASE_URL}/storage/v1/object/public/images/${path}`
}

interface OrderDetailClientProps {
  order: {
    id: string
    status: string
    amount_cents: number
    tracking_code?: string
    created_at: string
    shipping_address: Record<string, string>
    collection?: {
      child_name: string
      child_age?: number
      custom_message?: string
      items?: Array<{
        sort_order: number
        image?: {
          id: string
          title: string
          thumbnail_path: string
          storage_path: string
        }
      }>
    }
  }
}

export default function OrderDetailClient({ order }: OrderDetailClientProps) {
  const [status, setStatus] = useState(order.status)
  const [trackingCode, setTrackingCode] = useState(order.tracking_code || "")
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [saved, setSaved] = useState(false)

  const images = order.collection?.items?.sort((a, b) => a.sort_order - b.sort_order) || []
  const addr = order.shipping_address

  async function saveChanges() {
    setSaving(true)
    await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, tracking_code: trackingCode }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function downloadImages() {
    setDownloading(true)
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/download`)
      const data = await res.json()

      // Dynamic import to keep bundle clean
      const JSZip = (await import("jszip")).default
      const zip = new JSZip()
      const folder = zip.folder(`pedido_${order.id.slice(0, 8)}`)!

      for (const img of data.images) {
        const response = await fetch(img.url)
        const blob = await response.blob()
        folder.file(img.filename, blob)
      }

      const content = await zip.generateAsync({ type: "blob" })
      const url = URL.createObjectURL(content)
      const a = document.createElement("a")
      a.href = url
      a.download = `baixakids_${order.collection?.child_name?.replace(/\s+/g, "_")}_${order.id.slice(0, 8)}.zip`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
      alert("Erro ao baixar imagens.")
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-bg)", padding: "32px 0 60px" }}>
      <div className="container" style={{ maxWidth: 900 }}>
        {/* Back */}
        <Link href="/admin" style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          color: "var(--color-text-muted)", textDecoration: "none",
          fontWeight: 600, fontSize: "0.9rem", marginBottom: 24,
        }}>
          <ArrowLeft size={16} /> Voltar para pedidos
        </Link>

        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.8rem", fontWeight: 800 }}>
            📦 Pedido #{order.id.slice(0, 8).toUpperCase()}
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>
            {new Date(order.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, alignItems: "start" }}>
          {/* Left: Images */}
          <div>
            {/* Child info */}
            <div style={{
              background: "linear-gradient(135deg, #FFF3E0, #FFE8D6)",
              borderRadius: "var(--radius-lg)", padding: "20px 24px",
              marginBottom: 16, border: "1.5px dashed var(--color-orange)",
            }}>
              <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.2rem", fontWeight: 800, marginBottom: 4 }}>
                Livro de Colorir da {order.collection?.child_name} 🌟
              </h2>
              {order.collection?.child_age && (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                  {order.collection.child_age} anos
                </p>
              )}
              {order.collection?.custom_message && (
                <p style={{ fontSize: "0.85rem", fontStyle: "italic", marginTop: 6, color: "var(--color-text)" }}>
                  &ldquo;{order.collection.custom_message}&rdquo;
                </p>
              )}
            </div>

            {/* Download button */}
            <button
              onClick={downloadImages}
              disabled={downloading}
              style={{
                display: "flex", alignItems: "center", gap: 8, marginBottom: 20,
                padding: "12px 24px", borderRadius: "var(--radius-md)", border: "none",
                background: downloading ? "#E5E7EB" : "linear-gradient(135deg, var(--color-secondary), #38B2AC)",
                color: downloading ? "#9CA3AF" : "white",
                fontFamily: "Nunito, sans-serif", fontWeight: 800, fontSize: "0.95rem",
                cursor: downloading ? "not-allowed" : "pointer",
                boxShadow: downloading ? "none" : "0 4px 16px rgba(78,205,196,0.35)",
                transition: "all 0.2s",
              }}
            >
              {downloading ? <><Loader2 size={18} className="animate-spin" /> Gerando ZIP...</> : <><Download size={18} /> Baixar {images.length} imagens (ZIP)</>}
            </button>

            {/* Image Preview Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 8 }}>
              {images.map((item, i) => item.image && (
                <div key={item.image.id} style={{
                  borderRadius: "var(--radius-sm)", overflow: "hidden",
                  boxShadow: "var(--shadow-card)", position: "relative",
                  background: "var(--color-surface)",
                }}>
                  <div style={{ position: "relative", aspectRatio: "3/4" }}>
                    <Image
                      src={getImageUrl(item.image.thumbnail_path || item.image.storage_path)}
                      alt={item.image.title}
                      fill
                      sizes="120px"
                      style={{ objectFit: "cover" }}
                    />
                    <div style={{
                      position: "absolute", top: 4, left: 4,
                      background: "rgba(0,0,0,0.55)", color: "white",
                      borderRadius: "999px", padding: "1px 6px",
                      fontSize: "0.6rem", fontWeight: 700,
                    }}>
                      {i + 1}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Controls */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Status + tracking */}
            <div style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
              padding: "24px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1rem", fontWeight: 800, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Package size={16} color="var(--color-primary)" /> Gerenciar Pedido
              </h2>

              <label style={labelStyle}>Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                style={{ ...inputStyle, cursor: "pointer" }}
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>

              <label style={labelStyle}>Código de rastreio</label>
              <input
                type="text"
                placeholder="Ex: BR123456789BR"
                value={trackingCode}
                onChange={e => setTrackingCode(e.target.value)}
                style={inputStyle}
              />

              <button
                onClick={saveChanges}
                disabled={saving}
                style={{
                  width: "100%", padding: "12px",
                  border: "none", borderRadius: "var(--radius-md)",
                  background: saved
                    ? "linear-gradient(135deg, #22c55e, #16a34a)"
                    : "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
                  color: "white", fontFamily: "Nunito, sans-serif",
                  fontWeight: 800, fontSize: "0.9rem", cursor: saving ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  transition: "all 0.3s",
                }}
              >
                {saving ? <><Loader2 size={16} className="animate-spin" /> Salvando...</>
                  : saved ? <><Check size={16} /> Salvo!</>
                    : "Salvar alterações"}
              </button>
            </div>

            {/* Delivery address */}
            <div style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
              padding: "20px 24px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1rem", fontWeight: 800, marginBottom: 12 }}>
                📍 Endereço de entrega
              </h2>
              {addr && (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.8 }}>
                  <strong style={{ color: "var(--color-text)" }}>{addr.name}</strong><br />
                  {addr.street}, {addr.number}{addr.complement ? `, ${addr.complement}` : ""}<br />
                  {addr.neighborhood} — {addr.city}/{addr.state}<br />
                  CEP: {addr.zip}<br />
                  📱 {addr.phone}
                </p>
              )}
            </div>

            {/* Financial */}
            <div style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
              padding: "20px 24px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 600 }}>Total recebido</span>
                <span style={{ fontWeight: 900, fontSize: "1.2rem", color: "var(--color-primary)" }}>
                  R$ {(order.amount_cents / 100).toFixed(2).replace(".", ",")}
                </span>
              </div>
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
