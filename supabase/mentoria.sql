-- Private student/mentor message room. No public or anonymous access.
begin;
create table if not exists public.gainfox_mentor_messages (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.profiles(id) on delete cascade,
 author_id uuid not null references public.profiles(id) on delete cascade,
 kind text not null check (kind in ('contato','trade')),
 sender_label text not null check (char_length(sender_label) between 1 and 100),
 body text not null check (char_length(btrim(body)) between 1 and 4000),
 created_at timestamptz not null default now()
);
create index if not exists gainfox_mentor_messages_student_created on public.gainfox_mentor_messages(student_id,kind,created_at desc,id);
create index if not exists gainfox_mentor_messages_created on public.gainfox_mentor_messages(created_at desc);
alter table public.gainfox_mentor_messages enable row level security;
revoke all on public.gainfox_mentor_messages from anon, authenticated;
grant select on public.gainfox_mentor_messages to authenticated;
grant insert(student_id,author_id,kind,sender_label,body) on public.gainfox_mentor_messages to authenticated;
create policy gainfox_mentor_select on public.gainfox_mentor_messages for select to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and (p.role='admin' or (p.access_granted is true and student_id=p.id))));
create policy gainfox_mentor_insert on public.gainfox_mentor_messages for insert to authenticated
with check (author_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and (p.role='admin' or (p.access_granted is true and student_id=p.id))));
commit;
