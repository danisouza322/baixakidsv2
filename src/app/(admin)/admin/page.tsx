import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Package, Clock, Truck, CheckCircle2, ChevronRight } from "lucide-react"

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending:    { label: "Aguardando pagamento", color: "#F59E0B", bg: "#FEF3C7" },
  paid:       { label: "Pago ✓",              color: "#22C55E", bg: "#DCFCE7" },
  production: { label: "Em produção",          color: "#6366F1", bg: "#EEF2FF" },
  shipped:    { label: "Enviado",              color: "#0EA5E9", bg: "#E0F7FA" },
  delivered:  { label: "Entregue",             color: "#22C55E", bg: "#DCFCE7" },
}

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: orders } = await supabase
    .from("orders")
    .select("*, collection:collections(child_name, items:collection_items(id))")
    .order("created_at", { ascending: false })

  const counts = {
    all: orders?.length || 0,
    pending: orders?.filter(o => o.status === "pending").length || 0,
    paid: orders?.filter(o => o.status === "paid").length || 0,
    production: orders?.filter(o => o.status === "production").length || 0,
    shipped: orders?.filter(o => o.status === "shipped").length || 0,
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-bg)", padding: "32px 0 60px" }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: "Baloo 2, cursive", fontSize: "2rem", fontWeight: 800, marginBottom: 4 }}>
            📦 Painel de Pedidos
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>Gerencie todos os pedidos da BaixaKids</p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 32 }}>
          {[
            { label: "Total", value: counts.all, icon: <Package size={20} />, color: "var(--color-primary)" },
            { label: "Aguardando", value: counts.pending, icon: <Clock size={20} />, color: "#F59E0B" },
            { label: "Pagos", value: counts.paid, icon: <CheckCircle2 size={20} />, color: "#22C55E" },
            { label: "Em produção", value: counts.production, icon: <Package size={20} />, color: "#6366F1" },
            { label: "Enviados", value: counts.shipped, icon: <Truck size={20} />, color: "#0EA5E9" },
          ].map(stat => (
            <div key={stat.label} style={{
              background: "var(--color-surface)", borderRadius: "var(--radius-md)",
              padding: "16px 20px", boxShadow: "var(--shadow-card)",
              border: "1.5px solid var(--color-border)",
            }}>
              <div style={{ color: stat.color, marginBottom: 6 }}>{stat.icon}</div>
              <div style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.8rem", fontWeight: 800, color: stat.color }}>
                {stat.value}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", fontWeight: 600 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Orders table */}
        <div style={{
          background: "var(--color-surface)", borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-card)", border: "1.5px solid var(--color-border)",
          overflow: "hidden",
        }}>
          <div style={{ padding: "20px 24px", borderBottom: "1.5px solid var(--color-border)" }}>
            <h2 style={{ fontFamily: "Baloo 2, cursive", fontSize: "1.1rem", fontWeight: 800 }}>
              Todos os pedidos
            </h2>
          </div>

          {!orders || orders.length === 0 ? (
            <div style={{ padding: "48px", textAlign: "center", color: "var(--color-text-muted)" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>📭</div>
              <p style={{ fontWeight: 600 }}>Nenhum pedido ainda</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--color-surface-2)" }}>
                    {["Pedido", "Criança", "Páginas", "Status", "Total", "Data", ""].map(h => (
                      <th key={h} style={{
                        padding: "12px 16px", textAlign: "left",
                        fontSize: "0.78rem", fontWeight: 800,
                        color: "var(--color-text-muted)", textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order, i) => {
                    const st = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
                    return (
                      <tr key={order.id} style={{
                        borderTop: "1px solid var(--color-border)",
                        background: i % 2 === 0 ? "white" : "var(--color-bg)",
                        transition: "background 0.15s",
                      }}>
                        <td style={{ padding: "14px 16px", fontSize: "0.82rem", fontWeight: 700, color: "var(--color-text-muted)" }}>
                          #{order.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td style={{ padding: "14px 16px", fontWeight: 700 }}>
                          {order.collection?.child_name || "—"}
                        </td>
                        <td style={{ padding: "14px 16px", color: "var(--color-text-muted)" }}>
                          {order.collection?.items?.length || 0} imgs
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{
                            display: "inline-block",
                            padding: "3px 10px", borderRadius: "999px",
                            background: st.bg, color: st.color,
                            fontSize: "0.75rem", fontWeight: 700,
                          }}>
                            {st.label}
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px", fontWeight: 700, color: "var(--color-primary)" }}>
                          R$ {(order.amount_cents / 100).toFixed(2).replace(".", ",")}
                        </td>
                        <td style={{ padding: "14px 16px", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                          {new Date(order.created_at).toLocaleDateString("pt-BR")}
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <Link href={`/admin/pedidos/${order.id}`} style={{
                            textDecoration: "none", display: "flex", alignItems: "center", gap: 4,
                            color: "var(--color-primary)", fontWeight: 700, fontSize: "0.85rem",
                          }}>
                            Ver <ChevronRight size={14} />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
