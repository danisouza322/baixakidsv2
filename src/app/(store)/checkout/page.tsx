"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useBookStore } from "@/store/bookStore"
import { MapPin, ShoppingBag, ChevronRight, Loader2 } from "lucide-react"

const PRICE = parseFloat(process.env.NEXT_PUBLIC_BOOK_PRICE_CENTS || "2490") / 100
const SHIPPING = 19.90

const STATES = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"]

export default function CheckoutPage() {
  const router = useRouter()
  const { images, childName, childAge, customMessage } = useBookStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    recipientName: "", street: "", number: "", complement: "",
    neighborhood: "", city: "", state: "", zip: "", phone: "",
  })

  const total = PRICE + SHIPPING

  function update(field: string, val: string) {
    setForm(prev => ({ ...prev, [field]: val }))
  }

  function formatZip(val: string) {
    return val.replace(/\D/g, "").replace(/(\d{5})(\d)/, "$1-$2").slice(0, 9)
  }

  function formatPhone(val: string) {
    return val.replace(/\D/g, "").replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3").slice(0, 15)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            name: form.recipientName,
            street: form.street,
            number: form.number,
            complement: form.complement,
            neighborhood: form.neighborhood,
            city: form.city,
            state: form.state,
            zip: form.zip,
            phone: form.phone,
          },
          images: images.map(img => img.id),
          childName, childAge, customMessage,
        }),
      })
      const data = await res.json()
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      } else {
        alert("Erro ao criar pedido. Tente novamente.")
      }
    } catch {
      alert("Erro ao processar pagamento.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: "32px 0 40px" }}>
      <div className="container">
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: 8 }}>🏠</div>
          <h1 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.8rem", fontWeight: 800, marginBottom: 8 }}>
            Endereço de Entrega
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>Preencha onde vamos entregar o livrinho!</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr min(360px, 100%)", gap: 24, alignItems: "start" }}>
            {/* Address form */}
            <div style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
              padding: "28px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.1rem", fontWeight: 800, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
                <MapPin size={18} color="var(--color-primary)" /> Dados do destinatário
              </h2>

              <label style={labelStyle}>Nome completo do destinatário *</label>
              <input required style={inputStyle} placeholder="Ex: Ana Paula Silva" value={form.recipientName} onChange={e => update("recipientName", e.target.value)} />

              <label style={labelStyle}>CEP *</label>
              <input required style={inputStyle} placeholder="00000-000" value={form.zip} onChange={e => update("zip", formatZip(e.target.value))} />

              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Rua / Avenida *</label>
                  <input required style={inputStyle} placeholder="Nome da rua" value={form.street} onChange={e => update("street", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Número *</label>
                  <input required style={inputStyle} placeholder="123" value={form.number} onChange={e => update("number", e.target.value)} />
                </div>
              </div>

              <label style={labelStyle}>Complemento</label>
              <input style={inputStyle} placeholder="Apto, bloco..." value={form.complement} onChange={e => update("complement", e.target.value)} />

              <label style={labelStyle}>Bairro *</label>
              <input required style={inputStyle} placeholder="Nome do bairro" value={form.neighborhood} onChange={e => update("neighborhood", e.target.value)} />

              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Cidade *</label>
                  <input required style={inputStyle} placeholder="Sua cidade" value={form.city} onChange={e => update("city", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Estado *</label>
                  <select required style={{...inputStyle, cursor: "pointer"}} value={form.state} onChange={e => update("state", e.target.value)}>
                    <option value="">UF</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <label style={labelStyle}>WhatsApp / Telefone *</label>
              <input required style={inputStyle} placeholder="(11) 99999-9999" value={form.phone} onChange={e => update("phone", formatPhone(e.target.value))} />
            </div>

            {/* Order Summary */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{
                background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
                padding: "24px", boxShadow: "var(--shadow-card)",
                border: "1.5px solid var(--color-border)",
              }}>
                <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.1rem", fontWeight: 800, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                  <ShoppingBag size={18} color="var(--color-primary)" /> Resumo
                </h2>

                <div style={{
                  background: "linear-gradient(135deg, #FFF3E0, #FFE8D6)",
                  borderRadius: "var(--radius-md)", padding: "14px 16px",
                  marginBottom: 16, textAlign: "center",
                  border: "1.5px dashed var(--color-orange)",
                }}>
                  <p style={{ fontFamily: "Baloo 2, cursive", fontWeight: 800, fontSize: "1rem" }}>
                    Livro de Colorir
                  </p>
                  <p style={{ fontFamily: "Baloo 2, cursive", fontWeight: 700, color: "var(--color-primary)", fontSize: "1.1rem" }}>
                    da {childName || "..."} 🌟
                  </p>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: 4 }}>
                    {images.length} imagens selecionadas
                  </p>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.9rem" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Livrinho impresso</span>
                  <span style={{ fontWeight: 700 }}>R$ {PRICE.toFixed(2).replace(".", ",")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.9rem" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Frete</span>
                  <span style={{ fontWeight: 700 }}>R$ {SHIPPING.toFixed(2).replace(".", ",")}</span>
                </div>
                <div style={{ borderTop: "1.5px solid var(--color-border)", paddingTop: 12, display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <span style={{ fontWeight: 800 }}>Total</span>
                  <span style={{ fontWeight: 900, fontSize: "1.3rem", color: "var(--color-primary)" }}>
                    R$ {total.toFixed(2).replace(".", ",")}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%", marginTop: 16,
                    padding: "14px", borderRadius: "var(--radius-lg)",
                    border: "none",
                    background: loading ? "#E5E7EB" : "linear-gradient(135deg, var(--color-primary), var(--color-orange))",
                    color: loading ? "#9CA3AF" : "white",
                    fontFamily: "Nunito, sans-serif", fontWeight: 800, fontSize: "1rem",
                    cursor: loading ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    boxShadow: loading ? "none" : "0 4px 20px rgba(255,107,107,0.35)",
                    transition: "all 0.2s",
                  }}
                >
                  {loading ? <><Loader2 size={18} className="animate-spin" /> Processando...</> : <>Pagar com Mercado Pago <ChevronRight size={18} /></>}
                </button>

                <p style={{ marginTop: 10, textAlign: "center", fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                  🔒 Pagamento seguro via Mercado Pago
                </p>
              </div>
            </div>
          </div>
        </form>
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
  transition: "border-color 0.2s",
}
