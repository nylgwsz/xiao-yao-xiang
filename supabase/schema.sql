-- 在 Supabase 控制台 → SQL Editor 中执行本文件

create table if not exists public.cabinets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null default '家里药箱',
  created_at timestamptz not null default now()
);

create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  cabinet_id uuid not null references public.cabinets (id) on delete cascade,
  name text not null,
  spec text default '',
  quantity numeric not null default 0,
  unit text not null default '盒',
  expiry_date date,
  category text not null default '其他',
  location text default '',
  note text default '',
  updated_at timestamptz not null default now()
);

create index if not exists medicines_cabinet_id_idx on public.medicines (cabinet_id);

-- 表级授权（新项目默认可能不给 anon，缺少会报 42501）
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.cabinets to anon, authenticated;
grant select, insert, update, delete on table public.medicines to anon, authenticated;

-- 家庭口令场景：允许匿名用 anon key 读写（勿把敏感医疗隐私放这里）
alter table public.cabinets enable row level security;
alter table public.medicines enable row level security;

drop policy if exists "cabinets_anon_all" on public.cabinets;
create policy "cabinets_anon_all"
  on public.cabinets
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "medicines_anon_all" on public.medicines;
create policy "medicines_anon_all"
  on public.medicines
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- Realtime：把 medicines 加入 publication
alter publication supabase_realtime add table public.medicines;
