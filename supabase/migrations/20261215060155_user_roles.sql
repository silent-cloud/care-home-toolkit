create table public.user_roles (
    user_id uuid primary key references auth.users (id) on delete cascade,
    is_admin boolean not null default false,
    created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

revoke all on table public.user_roles from public, anon, authenticated;
grant select on table public.user_roles to authenticated;

create policy "Users can view their own role"
on public.user_roles
for select
to authenticated
using ((select auth.uid()) = user_id);

create function public.create_user_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.user_roles (user_id)
    values (new.id);
    return new;
end;
$$;

revoke all on function public.create_user_role() from public, anon, authenticated;

create trigger on_auth_user_created_create_role
after insert on auth.users
for each row
execute function public.create_user_role();

insert into public.user_roles (user_id)
select id
from auth.users
on conflict (user_id) do nothing;