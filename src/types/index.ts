export interface Image {
  id: string
  title: string
  storage_path: string
  thumbnail_path: string
  category: string
  age_group: string
  tags: string[]
  is_active: boolean
  created_at: string
}

export interface Collection {
  id: string
  user_id: string
  child_name: string
  child_age?: number
  custom_message?: string
  status: "draft" | "ordered"
  created_at: string
}

export interface CollectionItem {
  id: string
  collection_id: string
  image_id: string
  sort_order: number
  image?: Image
}

export interface ShippingAddress {
  name: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
  zip: string
  phone: string
}

export interface Order {
  id: string
  collection_id: string
  user_id: string
  status: "pending" | "paid" | "production" | "shipped" | "delivered"
  amount_cents: number
  shipping_address: ShippingAddress
  mp_payment_id?: string
  tracking_code?: string
  created_at: string
  updated_at: string
  collection?: Collection & { items: (CollectionItem & { image?: Image })[] }
}
