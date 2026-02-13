-- AI Voice Cashier - Initial Schema
-- NOTE: RLS policies below use anon read/write for demo/take-home only.
-- In production, use proper auth and restrictive RLS.

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now() not null,
  status text not null default 'queued',
  channel text not null default 'chat',
  total_cents int not null default 0,
  receipt_text text,
  started_at timestamptz,
  completed_at timestamptz
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  name text not null,
  size text,
  temp text,
  milk text,
  ice text,
  sweetness text,
  shots int,
  syrup jsonb,
  extras jsonb,
  price_cents int not null default 0
);

create index idx_orders_status on orders(status);
create index idx_orders_created_at on orders(created_at);
create index idx_order_items_order_id on order_items(order_id);

-- Enable realtime for orders (barista view)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table orders;
  end if;
end $$;

-- RLS: For take-home demo only - allow anon read/write.
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "Allow anon read orders" on orders for select using (true);
create policy "Allow anon insert orders" on orders for insert with check (true);
create policy "Allow anon update orders" on orders for update using (true);

create policy "Allow anon read order_items" on order_items for select using (true);
create policy "Allow anon insert order_items" on order_items for insert with check (true);
create policy "Allow anon update order_items" on order_items for update using (true);
