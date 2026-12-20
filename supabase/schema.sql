-- Tools-X Bangla Hardened Supabase Schema & RLS
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.admin_users (
  email text primary key,
  role text not null default 'admin' check (role in ('admin', 'superadmin')),
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('resources', 'tutorials', 'courses', 'links')),
  slug text not null unique,
  title text not null,
  category text not null default 'AI Tools',
  cover_title text not null default '',
  cover_sub text not null default '',
  cover_color text not null default '#16130F',
  cover_image text not null default '',
  "desc" text not null default '',
  content text not null default '',
  price integer not null default 0,
  old_price integer not null default 0,
  is_free boolean not null default true,
  show_download boolean not null default false,
  file_url text not null default '',
  file_name text not null default '',
  video_url text not null default '',
  links jsonb not null default '[]'::jsonb,
  facebook_video_url text not null default '',
  youtube_video_url text not null default '',
  instagram_video_url text not null default '',
  tiktok_video_url text not null default '',
  tags text not null default '',
  duration text not null default '',
  level text not null default 'সবার জন্য',
  features jsonb not null default '[]'::jsonb,
  modules jsonb not null default '[]'::jsonb,
  enroll_url text not null default '',
  icon_letter text not null default '',
  published boolean not null default true,
  featured boolean not null default false,
  views integer not null default 0,
  downloads integer not null default 0,
  likes integer not null default 0,
  loves integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  "desc" text not null default '',
  platform text not null default 'YouTube',
  duration text not null default '',
  url text not null default '',
  playlist text not null default 'AI Tools',
  cover_color text not null default '#16130F',
  cover_title text not null default '',
  related_resource_slug text not null default '',
  views integer not null default 0,
  published boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id text primary key default gen_random_uuid()::text,
  target_type text not null,
  target_id text not null,
  name text not null check (char_length(name) between 1 and 100),
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  course_title text not null,
  target_type text not null default 'courses',
  price integer not null default 0,
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 6 and 30),
  email text not null default '',
  payment_method text not null default 'bKash',
  sender_number text not null default '',
  trx_id text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id text primary key default gen_random_uuid()::text,
  name text not null check (char_length(name) between 1 and 100),
  contact text not null check (char_length(contact) between 3 and 150),
  topic text not null default 'রিসোর্স নিয়ে প্রশ্ন',
  text text not null check (char_length(text) between 1 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.visitor_logs (
  id text primary key default gen_random_uuid()::text,
  ip text not null default '',
  country text not null default 'Unknown',
  city text not null default '',
  region text not null default '',
  device text not null default 'Desktop',
  browser text not null default '',
  os text not null default '',
  path text not null default '/',
  referrer text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.promo_codes (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value integer not null default 0,
  active boolean not null default true,
  uses integer not null default 0,
  max_uses integer not null default 0,
  created_at timestamptz not null default now()
);

-- Helper function to check superadmin role securely
create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
      and role = 'superadmin'
  )
  or coalesce(auth.jwt()->'app_metadata'->>'role', '') = 'superadmin';
$$;

-- Safe public metric increment RPC (prevents arbitrary column updates)
create or replace function public.increment_item_metric(p_item_id text, p_metric text)
returns void
language plpgsql
security definer
as $$
begin
  if p_metric = 'views' then
    update public.items set views = views + 1 where id = p_item_id;
  elsif p_metric = 'downloads' then
    update public.items set downloads = downloads + 1 where id = p_item_id;
  elsif p_metric = 'likes' then
    update public.items set likes = likes + 1 where id = p_item_id;
  elsif p_metric = 'loves' then
    update public.items set loves = loves + 1 where id = p_item_id;
  end if;
end;
$$;

-- Safe column migrations for existing tables
alter table public.items add column if not exists show_download boolean not null default false;
alter table public.enrollments
  add column if not exists target_type text not null default 'courses',
  add column if not exists payment_method text not null default 'bKash',
  add column if not exists sender_number text not null default '',
  add column if not exists trx_id text not null default '';

-- Enable Row Level Security
alter table public.admin_users enable row level security;
alter table public.items enable row level security;
alter table public.videos enable row level security;
alter table public.comments enable row level security;
alter table public.enrollments enable row level security;
alter table public.messages enable row level security;
alter table public.visitor_logs enable row level security;
alter table public.promo_codes enable row level security;

-- admin_users: authenticated user can only read their own row
drop policy if exists "Read own admin record" on public.admin_users;
create policy "Read own admin record" on public.admin_users
  for select using (lower(email) = lower(coalesce(auth.jwt()->>'email', '')));

-- items: public can read published; only superadmin can write/read drafts
drop policy if exists "Public read published items" on public.items;
drop policy if exists "Superadmin insert items" on public.items;
drop policy if exists "Superadmin update items" on public.items;
drop policy if exists "Superadmin delete items" on public.items;
create policy "Public read published items" on public.items
  for select using (published = true or public.is_superadmin());
create policy "Superadmin insert items" on public.items
  for insert with check (public.is_superadmin());
create policy "Superadmin update items" on public.items
  for update using (public.is_superadmin());
create policy "Superadmin delete items" on public.items
  for delete using (public.is_superadmin());

-- videos: public can read published; only superadmin can write/read drafts
drop policy if exists "Public read published videos" on public.videos;
drop policy if exists "Superadmin insert videos" on public.videos;
drop policy if exists "Superadmin update videos" on public.videos;
drop policy if exists "Superadmin delete videos" on public.videos;
create policy "Public read published videos" on public.videos
  for select using (published = true or public.is_superadmin());
create policy "Superadmin insert videos" on public.videos
  for insert with check (public.is_superadmin());
create policy "Superadmin update videos" on public.videos
  for update using (public.is_superadmin());
create policy "Superadmin delete videos" on public.videos
  for delete using (public.is_superadmin());

-- comments: public can read and insert; only superadmin can delete
drop policy if exists "Public read comments" on public.comments;
drop policy if exists "Public insert comments" on public.comments;
drop policy if exists "Superadmin delete comments" on public.comments;
create policy "Public read comments" on public.comments
  for select using (true);
create policy "Public insert comments" on public.comments
  for insert with check (char_length(name) > 0 and char_length(text) > 0);
create policy "Superadmin delete comments" on public.comments
  for delete using (public.is_superadmin());

-- enrollments: public/logged-in user can insert & read their own; ONLY superadmin can read all/update/delete
drop policy if exists "Public insert enrollments" on public.enrollments;
drop policy if exists "Superadmin read enrollments" on public.enrollments;
drop policy if exists "Read own or superadmin enrollments" on public.enrollments;
drop policy if exists "Superadmin update enrollments" on public.enrollments;
drop policy if exists "Superadmin delete enrollments" on public.enrollments;
create policy "Public insert enrollments" on public.enrollments
  for insert with check (char_length(name) > 0 and char_length(phone) >= 6);
create policy "Read own or superadmin enrollments" on public.enrollments
  for select using (
    public.is_superadmin()
    or lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
  );
create policy "Superadmin update enrollments" on public.enrollments
  for update using (public.is_superadmin());
create policy "Superadmin delete enrollments" on public.enrollments
  for delete using (public.is_superadmin());

-- messages: public can insert only; ONLY superadmin can read/update/delete PII
drop policy if exists "Public insert messages" on public.messages;
drop policy if exists "Superadmin read messages" on public.messages;
drop policy if exists "Superadmin update messages" on public.messages;
drop policy if exists "Superadmin delete messages" on public.messages;
create policy "Public insert messages" on public.messages
  for insert with check (char_length(name) > 0 and char_length(contact) >= 3 and char_length(text) > 0);
create policy "Superadmin read messages" on public.messages
  for select using (public.is_superadmin());
create policy "Superadmin update messages" on public.messages
  for update using (public.is_superadmin());
create policy "Superadmin delete messages" on public.messages
  for delete using (public.is_superadmin());

-- visitor_logs: public can insert only; ONLY superadmin can read/delete
drop policy if exists "Public insert visitor_logs" on public.visitor_logs;
drop policy if exists "Superadmin read visitor_logs" on public.visitor_logs;
drop policy if exists "Superadmin delete visitor_logs" on public.visitor_logs;
create policy "Public insert visitor_logs" on public.visitor_logs
  for insert with check (char_length(path) > 0);
create policy "Superadmin read visitor_logs" on public.visitor_logs
  for select using (public.is_superadmin());
create policy "Superadmin delete visitor_logs" on public.visitor_logs
  for delete using (public.is_superadmin());

-- promo_codes: public can read active codes; ONLY superadmin can manage
drop policy if exists "Public read active promo_codes" on public.promo_codes;
drop policy if exists "Superadmin insert promo_codes" on public.promo_codes;
drop policy if exists "Superadmin update promo_codes" on public.promo_codes;
drop policy if exists "Superadmin delete promo_codes" on public.promo_codes;
create policy "Public read active promo_codes" on public.promo_codes
  for select using (active = true or public.is_superadmin());
create policy "Superadmin insert promo_codes" on public.promo_codes
  for insert with check (public.is_superadmin());
create policy "Superadmin update promo_codes" on public.promo_codes
  for update using (public.is_superadmin());
create policy "Superadmin delete promo_codes" on public.promo_codes
  for delete using (public.is_superadmin());

create or replace function public.increment_promo_use(p_code text)
returns void
language plpgsql
security definer
as $$
begin
  update public.promo_codes set uses = uses + 1 where upper(code) = upper(p_code);
end;
$$;
