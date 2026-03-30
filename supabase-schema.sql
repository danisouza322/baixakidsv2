-- ============================================================
-- BaixaKids v2 — Database Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================
-- IMAGES TABLE
-- ============================================================
create table if not exists images (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  storage_path  text not null,         -- path inside Supabase Storage bucket "images"
  thumbnail_path text not null,        -- optimized thumbnail path
  category      text not null,         -- e.g. 'Animais', 'Dinossauros'
  age_group     text not null,         -- '2-4 anos', '5-7 anos', '8-10 anos'
  tags          text[] default '{}',
  is_active     boolean default true,
  created_at    timestamptz default now()
);

-- Index for filters
create index if not exists idx_images_category on images(category);
create index if not exists idx_images_age_group on images(age_group);
create index if not exists idx_images_is_active on images(is_active);

-- ============================================================
-- COLLECTIONS TABLE
-- ============================================================
create table if not exists collections (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users(id) on delete cascade,
  child_name      text not null,
  child_age       int,
  custom_message  text,
  status          text not null default 'draft' check (status in ('draft', 'ordered')),
  created_at      timestamptz default now()
);

create index if not exists idx_collections_user_id on collections(user_id);

-- ============================================================
-- COLLECTION_ITEMS TABLE
-- ============================================================
create table if not exists collection_items (
  id              uuid primary key default gen_random_uuid(),
  collection_id   uuid references collections(id) on delete cascade,
  image_id        uuid references images(id) on delete cascade,
  sort_order      int not null default 0,
  created_at      timestamptz default now(),
  unique(collection_id, image_id)
);

create index if not exists idx_collection_items_collection_id on collection_items(collection_id);

-- ============================================================
-- ORDERS TABLE
-- ============================================================
create table if not exists orders (
  id                uuid primary key default gen_random_uuid(),
  collection_id     uuid references collections(id),
  user_id           uuid references auth.users(id),
  status            text not null default 'pending' check (status in ('pending', 'paid', 'production', 'shipped', 'delivered')),
  amount_cents      int not null,
  shipping_address  jsonb not null,
  mp_payment_id     text,
  tracking_code     text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

create index if not exists idx_orders_user_id on orders(user_id);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_created_at on orders(created_at desc);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger orders_updated_at
  before update on orders
  for each row execute function update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Images: public read, admin write
alter table images enable row level security;
create policy "Images are publicly readable" on images
  for select using (is_active = true);

-- Collections: users own theirs
alter table collections enable row level security;
create policy "Users can view own collections" on collections
  for select using (auth.uid() = user_id);
create policy "Users can insert own collections" on collections
  for insert with check (auth.uid() = user_id);
create policy "Users can update own collections" on collections
  for update using (auth.uid() = user_id);

-- Collection Items: via collection ownership
alter table collection_items enable row level security;
create policy "Users can view own collection items" on collection_items
  for select using (
    exists (select 1 from collections c where c.id = collection_id and c.user_id = auth.uid())
  );
create policy "Users can insert own collection items" on collection_items
  for insert with check (
    exists (select 1 from collections c where c.id = collection_id and c.user_id = auth.uid())
  );
create policy "Users can delete own collection items" on collection_items
  for delete using (
    exists (select 1 from collections c where c.id = collection_id and c.user_id = auth.uid())
  );

-- Orders: users see their own
alter table orders enable row level security;
create policy "Users can view own orders" on orders
  for select using (auth.uid() = user_id);
create policy "Users can insert own orders" on orders
  for insert with check (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKET
-- ============================================================
-- Run this in Supabase Dashboard > Storage > New Bucket
-- Name: images
-- Public: true
-- Allowed MIME types: image/webp, image/jpeg, image/png

-- ============================================================
-- SAMPLE DATA (optional — for testing)
-- ============================================================
insert into images (title, storage_path, thumbnail_path, category, age_group, tags) values
  ('Leão Corajoso',     'samples/leao.webp',    'samples/leao_thumb.webp',    'Animais',     '5-7 anos',  '{"safari","leão"}'),
  ('Dinossauro Rex',    'samples/dino.webp',     'samples/dino_thumb.webp',    'Dinossauros', '5-7 anos',  '{"dinossauro","t-rex"}'),
  ('Princesa do Mar',   'samples/princesa.webp', 'samples/princesa_thumb.webp','Princesas',   '5-7 anos',  '{"princesa","mar"}'),
  ('Bolinha de Neve',   'samples/urso.webp',     'samples/urso_thumb.webp',    'Animais',     '2-4 anos',  '{"urso","inverno"}'),
  ('Foguete Espacial',  'samples/foguete.webp',  'samples/foguete_thumb.webp', 'Veículos',    '5-7 anos',  '{"foguete","espaço"}'),
  ('Super Elefante',    'samples/elefante.webp', 'samples/elefante_thumb.webp','Animais',     '2-4 anos',  '{"elefante"}')
on conflict do nothing;
