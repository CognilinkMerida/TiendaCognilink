-- Ejecutar después de schema.sql en Supabase > SQL Editor.
alter table public.products
  add column if not exists cost_price numeric(12, 2) not null default 0
    check (cost_price >= 0);
alter table public.products
  add column if not exists units_sold integer default 0
    check (units_sold is null or units_sold >= 0);

-- NULL distingue los datos aún no consultados de un cero real.
alter table public.products alter column price drop not null;
alter table public.products alter column cost_price drop not null;
alter table public.products alter column cost_price drop default;
alter table public.products alter column stock drop not null;

insert into public.products (
  sku, name, slug, description, category, brand, price, cost_price,
  compare_at_price, image_url, stock, units_sold, rating, review_count,
  is_featured, is_bestseller, is_new, is_active
) values
  (
    'MLV-779854723',
    'Módulo ESP32-S3-WROOM-1 (N16R8) Dual-Core',
    'modulo-esp32-s3-wroom-1-n16r8-dual-core',
    'Módulo inalámbrico con SoC ESP32-S3 de doble núcleo Xtensa LX7, Wi-Fi de 2.4 GHz, Bluetooth 5 LE, 16 MB de Flash y 8 MB de PSRAM octal. Adecuado para TinyML, Edge AI, procesamiento de señales y desarrollo con ESP-IDF o MicroPython.',
    'Microcontroladores / Módulos IoT',
    'Espressif',
    null, null, null, '', null, null, 0, 0, false, false, false, false
  ),
  (
    'MLV-1026780480',
    'Tarjeta de Desarrollo ESP32-CAM con Cámara OV5640 (5MP)',
    'tarjeta-esp32-cam-camara-ov5640-5mp',
    'Placa de desarrollo con microcontrolador ESP32, Wi-Fi y Bluetooth, equipada con cámara OV5640 de 5 MP e interfaz DVP. Compatible con captura de imágenes de alta resolución, video MJPEG y tarjeta MicroSD; útil para visión por computador, supervisión IoT y transmisión web.',
    'Placas de desarrollo / Visión por Computador',
    'ESP32',
    null, null, null, '', null, null, 0, 0, false, false, false, false
  )
on conflict (sku) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  category = excluded.category,
  brand = excluded.brand;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
drop policy if exists "Admins can read their own admin membership" on public.admin_users;
create policy "Admins can read their own admin membership"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());
grant select on public.admin_users to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  movement_type text not null check (movement_type in ('purchase', 'sale', 'adjustment')),
  quantity_delta integer not null check (quantity_delta <> 0),
  unit_cost numeric(12, 2) not null default 0 check (unit_cost >= 0),
  unit_sale_price numeric(12, 2) check (unit_sale_price is null or unit_sale_price >= 0),
  notes text not null default '',
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  check (
    (movement_type = 'purchase' and quantity_delta > 0)
    or (movement_type = 'sale' and quantity_delta < 0 and unit_sale_price is not null)
    or (movement_type = 'adjustment')
  )
);

create index if not exists inventory_movements_created_at_idx
  on public.inventory_movements (created_at desc);
create index if not exists inventory_movements_product_idx
  on public.inventory_movements (product_id, created_at desc);

alter table public.inventory_movements enable row level security;
drop policy if exists "Admins can read inventory movements" on public.inventory_movements;
create policy "Admins can read inventory movements"
  on public.inventory_movements for select
  to authenticated
  using (public.is_admin());
drop policy if exists "Admins can record inventory movements" on public.inventory_movements;
create policy "Admins can record inventory movements"
  on public.inventory_movements for insert
  to authenticated
  with check (public.is_admin() and created_by = (select auth.uid()));

revoke all on public.inventory_movements from anon, authenticated;
grant select, insert on public.inventory_movements to authenticated;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant select, insert, update, delete on public.products to authenticated;

create or replace function public.apply_inventory_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set cost_price = case
        when new.movement_type = 'purchase'
          then ((coalesce(stock, 0) * coalesce(cost_price, 0)) + (new.quantity_delta * new.unit_cost)) / (coalesce(stock, 0) + new.quantity_delta)
        else cost_price
      end,
      units_sold = case
        when new.movement_type = 'sale' then coalesce(units_sold, 0) + abs(new.quantity_delta)
        else units_sold
      end,
      stock = coalesce(stock, 0) + new.quantity_delta,
      updated_at = now()
  where id = new.product_id
    and coalesce(stock, 0) + new.quantity_delta >= 0;

  if not found then
    raise exception 'Movimiento inválido: producto inexistente o inventario insuficiente.';
  end if;

  return new;
end;
$$;

revoke all on function public.apply_inventory_movement() from public, anon, authenticated;

drop trigger if exists apply_inventory_movement_after_insert on public.inventory_movements;
create trigger apply_inventory_movement_after_insert
  after insert on public.inventory_movements
  for each row execute function public.apply_inventory_movement();

create or replace function public.admin_sales_summary()
returns table (sold_units bigint, revenue numeric, gross_profit numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Acceso restringido a administradores.';
  end if;

  return query
  select
    coalesce(sum(units_sold), 0)::bigint,
    coalesce(sum(units_sold * price), 0),
    coalesce(sum(units_sold * (price - cost_price)), 0)
  from public.products
  where units_sold is not null;
end;
$$;

revoke all on function public.admin_sales_summary() from public, anon;
grant execute on function public.admin_sales_summary() to authenticated;
