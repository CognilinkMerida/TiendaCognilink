-- Ejecutar una vez en Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique,
  name text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default 'General',
  brand text not null default '',
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= price),
  image_url text not null default '',
  rating numeric(2, 1) not null default 0 check (rating between 0 and 5),
  review_count integer not null default 0 check (review_count >= 0),
  stock integer not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_created_at_idx
  on public.products (is_active, created_at desc);
create index if not exists products_active_category_idx
  on public.products (category) where is_active = true;
create index if not exists products_active_brand_idx
  on public.products (brand) where is_active = true;

alter table public.products enable row level security;

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

grant select on public.products to anon, authenticated;

-- Las altas y cambios de inventario se hacen desde el panel de Supabase.
-- No se concede escritura a los clientes públicos del navegador.
