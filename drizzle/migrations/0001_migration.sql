create or replace function public.extend_assignment_by_token(_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a record;
begin
  if _token is null or length(_token) < 16 then return jsonb_build_object('status','invalid'); end if;
  select id, title, status into a from assignments where confirmation_token = _token limit 1;
  if not found then return jsonb_build_object('status','invalid'); end if;
  if a.status = 'expired' then return jsonb_build_object('status','expired','title',a.title); end if;
  update assignments set confirmed_at = null, confirmation_sent_at = null, confirmation_token = null,
    expires_at = now() + interval '30 days' where id = a.id;
  return jsonb_build_object('status','extended','title',a.title);
end $$;
revoke all on function public.extend_assignment_by_token(text) from public;
grant execute on function public.extend_assignment_by_token(text) to anon, authenticated;