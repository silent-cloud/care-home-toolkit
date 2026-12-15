alter table public.employees
    add column is_active boolean not null default true;

insert into public.employees as current_employee (
    user_id,
    first_name,
    last_name,
    email
)
select
    id,
    raw_user_meta_data ->> 'first_name',
    raw_user_meta_data ->> 'last_name',
    email
from auth.users
on conflict (user_id) do update
set
    first_name = coalesce(current_employee.first_name, excluded.first_name),
    last_name = coalesce(current_employee.last_name, excluded.last_name),
    email = coalesce(current_employee.email, excluded.email);

create schema if not exists private;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_active_employee()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.employees
        where user_id = (select auth.uid())
          and is_active
    );
$$;

revoke all on function private.is_active_employee() from public, anon, authenticated;
grant execute on function private.is_active_employee() to authenticated;

drop policy if exists "Users can view their own role"
on public.user_roles;
create policy "Users can view their own role"
on public.user_roles
for select
to authenticated
using (
    user_id = (select auth.uid())
    and (select private.is_active_employee())
);

drop policy if exists "Users can view their own employee record"
on public.employees;
create policy "Users can view their own employee record"
on public.employees
for select
to authenticated
using (
    (select private.is_active_employee())
    and (
        user_id = (select auth.uid())
        or (select exists (
            select 1
            from public.user_roles
            where user_id = (select auth.uid())
              and is_admin
        ))
    )
);

drop policy if exists "Admins can insert employees"
on public.employees;
drop policy if exists "Admins can update employees"
on public.employees;
drop policy if exists "Admins can delete employees"
on public.employees;
revoke insert, update, delete on table public.employees from authenticated;

drop policy if exists "Enable read access for authenticated users"
on public.contacts;
create policy "Enable read access for authenticated users"
on public.contacts
for select
to authenticated
using ((select private.is_active_employee()));

drop policy if exists "Admins can insert contacts"
on public.contacts;
create policy "Admins can insert contacts"
on public.contacts
for insert
to authenticated
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can update contacts"
on public.contacts;
create policy "Admins can update contacts"
on public.contacts
for update
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
)
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can delete contacts"
on public.contacts;
create policy "Admins can delete contacts"
on public.contacts
for delete
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Enable read access for authenticated users"
on public.emails;
create policy "Enable read access for authenticated users"
on public.emails
for select
to authenticated
using ((select private.is_active_employee()));

drop policy if exists "Admins can insert emails"
on public.emails;
create policy "Admins can insert emails"
on public.emails
for insert
to authenticated
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can update emails"
on public.emails;
create policy "Admins can update emails"
on public.emails
for update
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
)
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can delete emails"
on public.emails;
create policy "Admins can delete emails"
on public.emails
for delete
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Enable read access for authenticated users"
on public.phone_numbers;
create policy "Enable read access for authenticated users"
on public.phone_numbers
for select
to authenticated
using ((select private.is_active_employee()));

drop policy if exists "Admins can insert phone numbers"
on public.phone_numbers;
create policy "Admins can insert phone numbers"
on public.phone_numbers
for insert
to authenticated
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can update phone numbers"
on public.phone_numbers;
create policy "Admins can update phone numbers"
on public.phone_numbers
for update
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
)
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can delete phone numbers"
on public.phone_numbers;
create policy "Admins can delete phone numbers"
on public.phone_numbers
for delete
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Enable read access for authenticated users"
on public.residents;
create policy "Enable read access for authenticated users"
on public.residents
for select
to authenticated
using ((select private.is_active_employee()));

drop policy if exists "Admins can insert residents"
on public.residents;
create policy "Admins can insert residents"
on public.residents
for insert
to authenticated
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can update residents"
on public.residents;
create policy "Admins can update residents"
on public.residents
for update
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
)
with check (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);

drop policy if exists "Admins can delete residents"
on public.residents;
create policy "Admins can delete residents"
on public.residents
for delete
to authenticated
using (
    (select private.is_active_employee())
    and (select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and is_admin
    ))
);