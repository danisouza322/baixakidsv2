import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const { shippingAddress, images: imageIds, childName, childAge, customMessage } = body

  if (!childName || !imageIds || imageIds.length < 40) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
  }

  // Create collection
  const { data: collection, error: collectionError } = await supabase
    .from("collections")
    .insert({ user_id: user.id, child_name: childName, child_age: childAge, custom_message: customMessage, status: "draft" })
    .select()
    .single()

  if (collectionError || !collection) {
    return NextResponse.json({ error: "Erro ao criar coleção" }, { status: 500 })
  }

  // Insert items
  const items = imageIds.map((id: string, index: number) => ({
    collection_id: collection.id,
    image_id: id,
    sort_order: index,
  }))
  await supabase.from("collection_items").insert(items)

  const PRICE = parseInt(process.env.NEXT_PUBLIC_BOOK_PRICE_CENTS || "2490")
  const SHIPPING_CENTS = 1990
  const totalCents = PRICE + SHIPPING_CENTS

  // Create order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      collection_id: collection.id,
      user_id: user.id,
      status: "pending",
      amount_cents: totalCents,
      shipping_address: shippingAddress,
    })
    .select()
    .single()

  if (orderError || !order) {
    return NextResponse.json({ error: "Erro ao criar pedido" }, { status: 500 })
  }

  // Create Mercado Pago preference
  try {
    const mpRes = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        items: [
          {
            id: order.id,
            title: `Livrinho de Colorir da ${childName}`,
            quantity: 1,
            currency_id: "BRL",
            unit_price: totalCents / 100,
          },
        ],
        payer: { email: user.email },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_APP_URL}/pedido/${order.id}`,
          failure: `${process.env.NEXT_PUBLIC_APP_URL}/checkout`,
          pending: `${process.env.NEXT_PUBLIC_APP_URL}/pedido/${order.id}`,
        },
        auto_return: "approved",
        external_reference: order.id,
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
      }),
    })

    const preference = await mpRes.json()
    const checkoutUrl = process.env.NODE_ENV === "production"
      ? preference.init_point
      : preference.sandbox_init_point

    return NextResponse.json({ checkoutUrl, orderId: order.id })
  } catch (err) {
    console.error("MP error:", err)
    return NextResponse.json({ error: "Erro ao criar preferência de pagamento" }, { status: 500 })
  }
}
