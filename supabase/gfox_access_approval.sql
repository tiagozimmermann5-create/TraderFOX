
alter table public.profiles
 add column if not exists access_review_status text not null default 'pending' check (access_review_status in ('pending','approved','refused')),
 add column if not exists approval_email_sent_at timestamptz,
 add column if not exists approval_email_attempted_at timestamptz;
update public.profiles set access_review_status='approved' where access_granted and access_review_status <> 'approved';
create schema if not exists academy_private;
revoke all on schema academy_private from public,anon;
grant usage on schema academy_private to authenticated;

create or replace function academy_private.claim_access_email() returns boolean
language plpgsql security definer set search_path='' as $$
begin
 update public.profiles p set approval_email_attempted_at=now()
 where p.id=(select auth.uid()) and p.role='student' and not p.access_granted and p.access_review_status='pending'
 and p.approval_email_sent_at is null
 and (p.approval_email_attempted_at is null or p.approval_email_attempted_at < now()-interval '5 minutes')
 and exists (select 1 from auth.users u where u.id=p.id and u.email_confirmed_at is not null);
 return found;
end;$$;
create or replace function academy_private.finish_access_email(sent boolean) returns void
language sql security definer set search_path='' as $$
 update public.profiles p set approval_email_sent_at=case when sent then now() else p.approval_email_sent_at end,
 approval_email_attempted_at=case when sent then p.approval_email_attempted_at else null end
 where p.id=(select auth.uid()) and p.role='student' and p.approval_email_attempted_at is not null and p.approval_email_sent_at is null;
$$;
create or replace function academy_private.admin_approval_students()
returns table(id uuid, full_name text,email text,access_granted boolean,review_status text,created_at timestamptz)
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin') then raise exception 'Acesso não autorizado'; end if;
 return query select p.id,p.full_name::text,u.email::text,p.access_granted,p.access_review_status,p.created_at
 from public.profiles p join auth.users u on u.id=p.id where p.role='student' order by p.created_at desc;
end;$$;
create or replace function academy_private.admin_decide_access(target_user_id uuid,approve boolean) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin') then raise exception 'Acesso não autorizado'; end if;
 update public.profiles p set access_granted=approve,access_review_status=case when approve then 'approved' else 'refused' end
 where p.id=target_user_id and p.role='student' and not p.access_granted and (p.access_review_status='pending' or (approve and p.access_review_status='refused'));
 return found;
end;$$;

create or replace function public.claim_access_email() returns boolean language sql security invoker set search_path='' as $$select academy_private.claim_access_email();$$;
create or replace function public.finish_access_email(sent boolean) returns void language sql security invoker set search_path='' as $$select academy_private.finish_access_email(sent);$$;
create or replace function public.admin_approval_students() returns table(id uuid,full_name text,email text,access_granted boolean,review_status text,created_at timestamptz) language sql security invoker set search_path='' as $$select * from academy_private.admin_approval_students();$$;
create or replace function public.admin_decide_access(target_user_id uuid,approve boolean) returns boolean language sql security invoker set search_path='' as $$select academy_private.admin_decide_access(target_user_id,approve);$$;
revoke all on function academy_private.claim_access_email() from public,anon; grant execute on function academy_private.claim_access_email() to authenticated;
revoke all on function academy_private.finish_access_email(boolean) from public,anon; grant execute on function academy_private.finish_access_email(boolean) to authenticated;
revoke all on function academy_private.admin_approval_students() from public,anon; grant execute on function academy_private.admin_approval_students() to authenticated;
revoke all on function academy_private.admin_decide_access(uuid,boolean) from public,anon; grant execute on function academy_private.admin_decide_access(uuid,boolean) to authenticated;
revoke all on function public.claim_access_email() from public,anon; grant execute on function public.claim_access_email() to authenticated;
revoke all on function public.finish_access_email(boolean) from public,anon; grant execute on function public.finish_access_email(boolean) to authenticated;
revoke all on function public.admin_approval_students() from public,anon; grant execute on function public.admin_approval_students() to authenticated;
revoke all on function public.admin_decide_access(uuid,boolean) from public,anon; grant execute on function public.admin_decide_access(uuid,boolean) to authenticated;
update public.gainfox_technical_lessons_v2 set
 title='Candles · Barra elefante, pavios e padrões de alta e baixa',
 summary='O corpo representa abertura e fechamento; pavios mostram máxima e mínima. A barra elefante tem corpo muito maior que o conjunto recente, sugerindo deslocamento forte. O contexto determina o significado.',
 method='Observe a tendência, a volatilidade, o suporte e a resistência. Martelo, estrela cadente, doji, engolfo, harami, pinça, marubozu e outras formações ganham significado no contexto. Um candle isolado não confirma reversão: espere reação ou rompimento estrutural. O laboratório mostra quarenta exemplos de padrões de alta, baixa e indecisão.',
 example='Após uma queda, um martelo com pavio inferior longo perto da demanda pode sugerir rejeição; a confirmação depende de rompimento ou continuidade. Uma barra elefante de alta pode indicar força, mas também exaustão após extensão excessiva. Todos os gráficos são exemplos didáticos.',
 question='Um martelo ou uma barra elefante garante uma entrada?',
 answer='Não. Examine estrutura, tendência, liquidez, tamanho do stop e confirmação; o padrão sozinho não garante resultado.'
 where id='gt-candles';
