-- OmniDnD co-DMs (milestone M57, D289). One DM seat stays; the DM appoints any number of
-- co-DMs from the members. Co-DMs share character editing and undo review with the DM but
-- never manage the campaign: settings, the seat, members and join requests stay with the DM,
-- because those checks look for role = 'dm' only.

alter table public.campaign_members drop constraint if exists campaign_members_role_check;
alter table public.campaign_members
  add constraint campaign_members_role_check check (role in ('dm', 'co_dm', 'player'));

-- True for the DM and for co-DMs of the campaign.
create or replace function public.is_campaign_dm(p_campaign text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.campaign_members
    where campaign_id = p_campaign and user_id = (select auth.uid()) and role in ('dm', 'co_dm')
  );
$$;

-- The DM makes a player a co-DM.
create or replace function public.appoint_co_dm(p_campaign text, p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.campaign_members
    where campaign_id = p_campaign and user_id = (select auth.uid()) and role = 'dm'
  ) then
    raise exception 'Only the DM can appoint co-DMs';
  end if;
  update public.campaign_members set role = 'co_dm'
  where campaign_id = p_campaign and user_id = p_user and role = 'player';
  if not found then
    raise exception 'That person is not a player in this campaign';
  end if;
end;
$$;

-- The DM removes a co-DM, or a co-DM steps down. Either way they become a player.
create or replace function public.remove_co_dm(p_campaign text, p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (
    p_user = (select auth.uid())
    or exists (
      select 1 from public.campaign_members
      where campaign_id = p_campaign and user_id = (select auth.uid()) and role = 'dm'
    )
  ) then
    raise exception 'Only the DM can remove a co-DM';
  end if;
  update public.campaign_members set role = 'player'
  where campaign_id = p_campaign and user_id = p_user and role = 'co_dm';
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'is_campaign_dm(text)',
    'appoint_co_dm(text, uuid)',
    'remove_co_dm(text, uuid)'
  ] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('revoke all on function public.%s from anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;
