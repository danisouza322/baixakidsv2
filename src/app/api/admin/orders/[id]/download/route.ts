import { NextRequest, NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  // Auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Use service role to access order + images
  const admin = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: order } = await admin
    .from("orders")
    .select("*, collection:collections(*, items:collection_items(*, image:images(*)))")
    .eq("id", id)
    .single()

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 })

  const items = order.collection?.items || []
  const imageUrls: { filename: string; url: string }[] = items.map(
    (item: { sort_order: number; image: { storage_path: string; title: string } }) => ({
      filename: `${String(item.sort_order + 1).padStart(3, "0")}_${item.image.title.replace(/\s+/g, "_")}.webp`,
      url: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/${item.image.storage_path}`,
    })
  )

  // Return JSON with signed download URLs (client will zip)
  return NextResponse.json({
    orderId: id,
    childName: order.collection?.child_name,
    images: imageUrls,
  })
}
