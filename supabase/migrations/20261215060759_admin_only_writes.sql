drop policy if exists "Enable insert for authenticated users only"
on public.contacts;
drop policy if exists "Admins can insert contacts"
on public.contacts;
create policy "Admins can insert contacts"
on public.contacts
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

create policy "Admins can update contacts"
on public.contacts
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

create policy "Admins can delete contacts"
on public.contacts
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

drop policy if exists "Enable insert for authenticated users only"
on public.emails;
create policy "Admins can insert emails"
on public.emails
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

create policy "Admins can update emails"
on public.emails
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

drop policy if exists "Enable delete for authenticated users"
on public.emails;
create policy "Admins can delete emails"
on public.emails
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

drop policy if exists "Enable insert for authenticated users only"
on public.phone_numbers;
create policy "Admins can insert phone numbers"
on public.phone_numbers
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

create policy "Admins can update phone numbers"
on public.phone_numbers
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

drop policy if exists "Enable delete for authenticated users"
on public.phone_numbers;
create policy "Admins can delete phone numbers"
on public.phone_numbers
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

drop policy if exists "Enable insert for authenticated users only"
on public.residents;
create policy "Admins can insert residents"
on public.residents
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

create policy "Admins can update residents"
on public.residents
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

create policy "Admins can delete residents"
on public.residents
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