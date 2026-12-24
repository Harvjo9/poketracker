create or replace function public.read_user_entries_page(p_after text default null,p_limit integer default 250)
returns table(entry_key text,value jsonb,updated_at timestamptz)
language sql stable security invoker set search_path = ''
as $$
 select e.entry_key,e.value,e.updated_at from public.user_entries e
 where e.user_id=(select auth.uid()) and (p_after is null or e.entry_key > p_after)
 order by e.entry_key asc limit least(greatest(coalesce(p_limit,250),1),250)
$$;
revoke execute on function public.read_user_entries_page(text,integer) from public,anon;
grant execute on function public.read_user_entries_page(text,integer) to authenticated;
notify pgrst,'reload schema';
