begin;
create table if not exists public.gainfox_lesson_progress(
 student_id uuid not null references public.profiles(id) on delete cascade,
 lesson_id text not null references public.gainfox_technical_lessons_v2(id) on delete cascade,
 completed_at timestamptz not null default now(),
 primary key(student_id,lesson_id)
);
create index if not exists gainfox_lesson_progress_lesson_id on public.gainfox_lesson_progress(lesson_id);
alter table public.gainfox_lesson_progress enable row level security;
revoke all on public.gainfox_lesson_progress from anon,authenticated;
grant select,delete on public.gainfox_lesson_progress to authenticated;
grant insert(student_id,lesson_id) on public.gainfox_lesson_progress to authenticated;
create policy gainfox_progress_select on public.gainfox_lesson_progress for select to authenticated using (student_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.access_granted is true));
create policy gainfox_progress_insert on public.gainfox_lesson_progress for insert to authenticated with check (student_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.access_granted is true));
create policy gainfox_progress_delete on public.gainfox_lesson_progress for delete to authenticated using (student_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.access_granted is true));
commit;
