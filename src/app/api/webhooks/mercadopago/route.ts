import { NextRequest, NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"

export async function POST(request: NextRequest) {
  const body = await request.json()

  // Mercado Pago sends different payload formats — handle both
  const paymentId = body?.data?.id || body?.id
  const topic = body?.type || body?.topic

  if (!paymentId || topic !== "payment") {
    return NextResponse.json({ ok: true })
  }

  try {
    // Fetch payment from MP
    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` },
    })
    const payment = await mpRes.json()

    const orderId = payment.external_reference
    const status = payment.status // "approved" | "rejected" | "pending"

    if (!orderId) return NextResponse.json({ ok: true })

    const supabase = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    if (status === "approved") {
      await supabase
        .from("orders")
        .update({
          status: "paid",
          mp_payment_id: String(paymentId),
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)

      // Mark collection as ordered
      const { data: order } = await supabase
        .from("orders")
        .select("collection_id")
        .eq("id", orderId)
        .single()

      if (order?.collection_id) {
        await supabase
          .from("collections")
          .update({ status: "ordered" })
          .eq("id", order.collection_id)
      }
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Webhook error:", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
