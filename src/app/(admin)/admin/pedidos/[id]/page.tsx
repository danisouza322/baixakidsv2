import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import OrderDetailClient from "./OrderDetailClient"

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: order } = await supabase
    .from("orders")
    .select("*, collection:collections(child_name, child_age, custom_message, items:collection_items(sort_order, image:images(id, title, thumbnail_path, storage_path)))")
    .eq("id", id)
    .single()

  if (!order) redirect("/admin")

  return <OrderDetailClient order={order} />
}
