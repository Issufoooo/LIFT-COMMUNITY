-- Cria automaticamente um registo em `profiles` sempre que um novo
-- utilizador se regista via Supabase Auth. Por defeito associa-o à
-- organização "LIFT" (única organização por agora — preparado para
-- SaaS multi-organização no futuro via metadata.organization_slug).

insert into organizations (slug, name, primary_color)
values ('lift', 'LIFT', '#ff4d29')
on conflict (slug) do nothing;

create or replace function handle_new_user()
returns trigger as $$
declare
  default_org_id uuid;
begin
  select id into default_org_id from organizations where slug = 'lift' limit 1;

  insert into public.profiles (id, organization_id, name, role)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'organization_id')::uuid, default_org_id),
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'participant'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
