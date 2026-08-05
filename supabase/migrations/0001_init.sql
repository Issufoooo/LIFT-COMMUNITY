-- LIFT Community Platform — schema inicial (multi-tenant / SaaS ready)
-- Toda a tabela de domínio tem organization_id, para permitir múltiplas
-- comunidades desportivas na mesma base de dados no futuro (v2.0+).

create extension if not exists "pgcrypto";

-- =========================================================
-- ORGANIZATIONS (tenant raiz)
-- =========================================================
create table organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  logo_url text,
  primary_color text default '#ff4d29',
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- =========================================================
-- USERS (perfil estendido — auth.users é gerido pelo Supabase Auth)
-- =========================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references organizations(id) on delete set null,
  name text not null,
  phone text,
  city text,
  avatar_url text,
  strava_athlete_id text,
  strava_access_token text,
  strava_refresh_token text,
  strava_token_expires_at timestamptz,
  points integer default 0,
  xp integer default 0,
  level integer default 1,
  role text not null default 'participant'
    check (role in ('participant', 'staff', 'admin', 'super_admin')),
  created_at timestamptz default now()
);

create index idx_profiles_org on profiles(organization_id);

-- =========================================================
-- EVENTS
-- =========================================================
create table events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  title text not null,
  slug text not null,
  description text,
  cover_image_url text,
  location_name text,
  location_lat double precision,
  location_lng double precision,
  event_date timestamptz not null,
  capacity integer,
  price_event numeric(10,2) not null default 0,
  price_event_tshirt numeric(10,2),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'hidden', 'cancelled', 'completed')),
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  unique (organization_id, slug)
);

create index idx_events_org on events(organization_id);
create index idx_events_status on events(organization_id, status);

create table event_sponsors (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  logo_url text
);

create table event_gallery (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  image_url text not null
);

-- =========================================================
-- REGISTRATIONS (inscrições)
-- =========================================================
create table event_registrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  ticket_type text not null check (ticket_type in ('event', 'event_tshirt')),
  tshirt_size text check (tshirt_size in ('XS','S','M','L','XL','XXL')),
  amount numeric(10,2) not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','cancelled','expired','refunded')),
  qr_code text unique not null default encode(gen_random_bytes(16), 'hex'),
  checked_in_at timestamptz,
  checked_in_by uuid references profiles(id),
  created_at timestamptz default now(),
  unique (event_id, user_id, ticket_type)
);

create index idx_registrations_event on event_registrations(event_id);
create index idx_registrations_user on event_registrations(user_id);
create index idx_registrations_qr on event_registrations(qr_code);

-- =========================================================
-- STORE (loja)
-- =========================================================
create table products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null,
  stock integer not null default 0,
  image_url text,
  category text,
  active boolean default true,
  created_at timestamptz default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  total numeric(10,2) not null,
  payment_method text not null default 'debitopay',
  status text not null default 'pending'
    check (status in ('pending','paid','cancelled','expired','refunded')),
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  quantity integer not null default 1,
  unit_price numeric(10,2) not null
);

-- =========================================================
-- PAYMENTS (DebitoPay)
-- =========================================================
create table payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  order_id uuid references orders(id) on delete cascade,
  registration_id uuid references event_registrations(id) on delete cascade,
  provider text not null default 'debitopay',
  provider_method text check (provider_method in ('mpesa','emola')),
  provider_reference text,
  provider_transaction_id text,
  amount numeric(10,2) not null,
  status text not null default 'pending'
    check (status in ('pending','paid','failed','cancelled','expired','refunded')),
  raw_callback jsonb,
  created_at timestamptz default now(),
  check (order_id is not null or registration_id is not null)
);

create index idx_payments_org on payments(organization_id);
create index idx_payments_reference on payments(provider_reference);

-- =========================================================
-- LOYALTY (fidelidade)
-- =========================================================
create table badges (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  code text not null,
  title text not null,
  description text,
  icon text,
  unique (organization_id, code)
);

create table user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  badge_id uuid not null references badges(id) on delete cascade,
  earned_at timestamptz default now(),
  unique (user_id, badge_id)
);

create table points_ledger (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  amount integer not null,
  reason text not null check (reason in ('event_completed','purchase','referral','manual_adjustment')),
  reference_id uuid,
  created_at timestamptz default now()
);

-- =========================================================
-- NOTIFICATIONS
-- =========================================================
create table notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text,
  type text not null default 'info'
    check (type in ('new_event','payment_confirmed','qr_code','reminder','promotion','birthday','info')),
  read boolean default false,
  created_at timestamptz default now()
);

create index idx_notifications_user on notifications(user_id, read);

-- =========================================================
-- updated_at trigger helper
-- =========================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.created_at = coalesce(new.created_at, now());
  return new;
end;
$$ language plpgsql;
