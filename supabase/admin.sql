-- GAIN FOX: operações administrativas protegidas por role.
-- Execute este arquivo no SQL Editor do Supabase antes de usar /admin.

create or replace function public.admin_list_students()
returns table (
  id uuid,
  full_name text,
  email text,
  access_granted boolean,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.full_name, u.email::text, p.access_granted, p.created_at
  from public.profiles as p
  join auth.users as u on u.id = p.id
  where exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
  )
  order by p.created_at desc;
$$;

create or replace function public.admin_grant_access(target_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  ) then
    raise exception 'Acesso negado: somente administradores podem liberar alunos.';
  end if;

  update public.profiles
  set access_granted = true
  where id = target_user_id
    and role = 'student';

  if not found then
    raise exception 'Aluno não encontrado ou conta não é de aluno.';
  end if;

  return true;
end;
$$;

revoke all on function public.admin_list_students() from public;
revoke all on function public.admin_grant_access(uuid) from public;
grant execute on function public.admin_list_students() to authenticated;
grant execute on function public.admin_grant_access(uuid) to authenticated;
