-- LIFT — Row Level Security
-- Regra geral: um utilizador só vê dados da sua própria organization_id.
-- Staff/Admin têm permissões alargadas dentro da mesma organização.

alter table organizations enable row level security;
alter table profiles enable row level security;
alter table events enable row level security;
alter table event_sponsors enable row level security;
alter table event_gallery enable row level security;
alter table event_registrations enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table badges enable row level security;
alter table user_badges enable row level security;
alter table points_ledger enable row level security;
alter table notifications enable row level security;

-- Helper: organization_id e role do utilizador autenticado
create or replace function auth_organization_id()
returns uuid as $$
  select organization_id from profiles where id = auth.uid();
$$ language sql stable security definer;

create or replace function auth_role()
returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql stable security definer;

-- ---------- PROFILES ----------
create policy "profiles_select_own_org" on profiles
  for select using (organization_id = auth_organization_id());

create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

create policy "profiles_admin_manage" on profiles
  for all using (
    organization_id = auth_organization_id() and auth_role() in ('admin','super_admin')
  );

-- ---------- EVENTS (públicos para leitura quando published) ----------
create policy "events_public_read" on events
  for select using (status = 'published' or organization_id = auth_organization_id());

create policy "events_admin_write" on events
  for insert with check (organization_id = auth_organization_id() and auth_role() in ('admin','super_admin'));

create policy "events_admin_update" on events
  for update using (organization_id = auth_organization_id() and auth_role() in ('admin','super_admin'));

create policy "events_admin_delete" on events
  for delete using (organization_id = auth_organization_id() and auth_role() in ('admin','super_admin'));

-- ---------- EVENT_REGISTRATIONS ----------
create policy "registrations_own_or_staff" on event_registrations
  for select using (
    user_id = auth.uid()
    or (organization_id = auth_organization_id() and auth_role() in ('staff','admin','super_admin'))
  );

create policy "registrations_insert_own" on event_registrations
  for insert with check (user_id = auth.uid() and organization_id = auth_organization_id());

create policy "registrations_staff_checkin" on event_registrations
  for update using (
    organization_id = auth_organization_id() and auth_role() in ('staff','admin','super_admin')
  );

-- ---------- PRODUCTS / ORDERS ----------
create policy "products_public_read" on products
  for select using (active = true or organization_id = auth_organization_id());

create policy "products_admin_write" on products
  for all using (organization_id = auth_organization_id() and auth_role() in ('admin','super_admin'));

create policy "orders_own_or_staff" on orders
  for select using (
    user_id = auth.uid()
    or (organization_id = auth_organization_id() and auth_role() in ('admin','super_admin'))
  );

create policy "orders_insert_own" on orders
  for insert with check (user_id = auth.uid() and organization_id = auth_organization_id());

create policy "order_items_via_order" on order_items
  for select using (
    exists (
      select 1 from orders o
      where o.id = order_items.order_id
      and (o.user_id = auth.uid() or o.organization_id = auth_organization_id())
    )
  );

-- ---------- PAYMENTS (só o dono e staff/admin; webhooks usam service_role) ----------
create policy "payments_own_or_admin" on payments
  for select using (
    organization_id = auth_organization_id() and auth_role() in ('admin','super_admin')
    or exists (
      select 1 from orders o where o.id = payments.order_id and o.user_id = auth.uid()
    )
    or exists (
      select 1 from event_registrations r where r.id = payments.registration_id and r.user_id = auth.uid()
    )
  );

-- ---------- BADGES / LOYALTY ----------
create policy "badges_public_read" on badges
  for select using (organization_id = auth_organization_id());

create policy "user_badges_own_or_staff" on user_badges
  for select using (
    user_id = auth.uid()
    or exists (select 1 from profiles p where p.id = user_badges.user_id and p.organization_id = auth_organization_id())
  );

create policy "points_ledger_own_or_admin" on points_ledger
  for select using (
    user_id = auth.uid()
    or (organization_id = auth_organization_id() and auth_role() in ('admin','super_admin'))
  );

-- ---------- NOTIFICATIONS ----------
create policy "notifications_own" on notifications
  for select using (user_id = auth.uid());

create policy "notifications_own_update" on notifications
  for update using (user_id = auth.uid());

-- Nota: inserts em payments/notifications a partir de webhooks e Edge Functions
-- usam a service_role key (bypassa RLS) — nunca expor essa key no frontend.
