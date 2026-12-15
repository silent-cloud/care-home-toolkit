create table public.employees (
    user_id uuid primary key references auth.users (id) on delete cascade,
    created_at timestamptz not null default now()
);

alter table public.employees enable row level security;

revoke all on table public.employees from public, anon, authenticated;
grant select, insert, update, delete on table public.employees to authenticated;

create policy "Users can view their own employee record"
on public.employees
for select
to authenticated
using (
    user_id = (select auth.uid())
    or (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

create policy "Admins can insert employees"
on public.employees
for insert
to authenticated
with check (
    (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

create policy "Admins can update employees"
on public.employees
for update
to authenticated
using (
    (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
)
with check (
    (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

create policy "Admins can delete employees"
on public.employees
for delete
to authenticated
using (
    (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);