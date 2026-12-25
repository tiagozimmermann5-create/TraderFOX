-- Recorded lesson audio, accessible only by authorized students.
create table if not exists public.gainfox_lesson_audio (
  lesson_id text primary key references public.gainfox_technical_lessons_v2(id) on delete cascade,
  audio_base64 text not null check (length(audio_base64) > 0),
  mime_type text not null default 'audio/mpeg' check (mime_type = 'audio/mpeg'),
  duration_seconds numeric not null check (duration_seconds > 0),
  created_at timestamptz not null default now()
);
alter table public.gainfox_lesson_audio enable row level security;
revoke all on public.gainfox_lesson_audio from public, anon, authenticated;
grant select on public.gainfox_lesson_audio to authenticated;
create policy "Authorized students can hear recorded lessons" on public.gainfox_lesson_audio
for select to authenticated using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.access_granted is true));
