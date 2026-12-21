-- OmniDnD DM edits switch (milestone M57, D288). On by default; only the DM turns it off.
-- The change queue (next migration) refuses DM changes while it is off.

alter table public.shared_campaigns
  add column if not exists dm_can_edit boolean not null default true;

create or replace function public.set_dm_can_edit(p_campaign text, p_on boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_on is null then
    raise exception 'Choose on or off';
  end if;
  if not exists (
    select 1 from public.campaign_members
    where campaign_id = p_campaign and user_id = (select auth.uid()) and role = 'dm'
  ) then
    raise exception 'Only the DM can change who edits characters';
  end if;
  update public.shared_campaigns set dm_can_edit = p_on where id = p_campaign;
end;
$$;

revoke all on function public.set_dm_can_edit(text, boolean) from public;
revoke all on function public.set_dm_can_edit(text, boolean) from anon;
grant execute on function public.set_dm_can_edit(text, boolean) to authenticated;
