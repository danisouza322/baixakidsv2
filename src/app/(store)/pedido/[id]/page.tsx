import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { redirect as nextRedirect } from "next/navigation"
import { CheckCircle2, Package, Clock, Truck } from "lucide-react"

const STATUS_MAP: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending: { label: "Aguardando pagamento", icon: <Clock size={20} />, color: "#F59E0B" },
  paid: { label: "Pagamento confirmado!", icon: <CheckCircle2 size={20} />, color: "#22C55E" },
  production: { label: "Em produção", icon: <Package size={20} />, color: "#6366F1" },
  shipped: { label: "Enviado! 🎉", icon: <Truck size={20} />, color: "#0EA5E9" },
  delivered: { label: "Entregue!", icon: <CheckCircle2 size={20} />, color: "#22C55E" },
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: order } = await supabase
    .from("orders")
    .select("*, collection:collections(*, items:collection_items(*, image:images(*)))")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!order) nextRedirect("/")

  const status = STATUS_MAP[order.status] || STATUS_MAP.pending
  const addr = order.shipping_address as Record<string, string>

  return (
    <div style={{ padding: "32px 0 40px" }}>
      <div className="container" style={{ maxWidth: 680 }}>
        {/* Success header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%",
            background: `${status.color}1A`,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
            border: `3px solid ${status.color}`,
          }}>
            <span style={{ color: status.color, transform: "scale(1.5)" }}>{status.icon}</span>
          </div>
          <h1 style={{ fontFamily: "Baloo 2, cursive", fontSize: "2rem", fontWeight: 800, marginBottom: 8 }}>
            {order.status === "paid" || order.status === "production" || order.status === "shipped" || order.status === "delivered"
              ? "Pedido Confirmado! 🎉" : "Pedido em processamento"}
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem" }}>
            Pedido #{order.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        {/* Status card */}
        <div style={{
          background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
          padding: "24px", marginBottom: 16,
          border: `2px solid ${status.color}40`,
          boxShadow: "var(--shadow-card)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ color: status.color }}>{status.icon}</div>
            <div>
              <p style={{ fontWeight: 800, fontSize: "1rem", color: status.color }}>
                {status.label}
              </p>
              {order.tracking_code && (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: 2 }}>
                  Código de rastreio: <strong>{order.tracking_code}</strong>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Book details */}
        <div style={{
          background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
          padding: "24px", marginBottom: 16, boxShadow: "var(--shadow-card)",
          border: "1.5px solid var(--color-border)",
        }}>
          <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.1rem", marginBottom: 12 }}>📚 Seu Livrinho</h2>
          <div style={{
            background: "linear-gradient(135deg, #FFF3E0, #FFE8D6)",
            borderRadius: "var(--radius-md)", padding: "16px", textAlign: "center",
            border: "1.5px dashed var(--color-orange)", marginBottom: 12,
          }}>
            <p style={{ fontFamily: "Baloo 2, cursive", fontWeight: 800, fontSize: "1.1rem" }}>
              Livro de Colorir da {order.collection?.child_name} 🌟
            </p>
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: 4 }}>
              {order.collection?.items?.length || 0} páginas selecionadas
            </p>
          </div>
        </div>

        {/* Delivery address */}
        <div style={{
          background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
          padding: "24px", marginBottom: 16, boxShadow: "var(--shadow-card)",
          border: "1.5px solid var(--color-border)",
        }}>
          <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.1rem", marginBottom: 12 }}>📍 Entrega</h2>
          {addr && (
            <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>
              {addr.name}<br />
              {addr.street}, {addr.number}{addr.complement ? `, ${addr.complement}` : ""}<br />
              {addr.neighborhood} — {addr.city}/{addr.state}<br />
              CEP: {addr.zip}
            </p>
          )}
        </div>

        {/* Total */}
        <div style={{
          background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
          padding: "20px 24px", boxShadow: "var(--shadow-card)",
          border: "1.5px solid var(--color-border)",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ fontWeight: 800, fontSize: "1rem" }}>Total pago</span>
          <span style={{ fontWeight: 900, fontSize: "1.3rem", color: "var(--color-primary)" }}>
            R$ {(order.amount_cents / 100).toFixed(2).replace(".", ",")}
          </span>
        </div>
      </div>
    </div>
  )
}
