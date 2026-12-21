-- OmniDnD undo requests for DM changes (milestone M58, D291). The owner asks, with a reason,
-- to undo applied DM changes from one group; the DM or a co-DM accepts or rejects; the
-- owner's app then undoes them or reports why it could not. Nobody updates or deletes any of
-- these rows; they leave with the campaign.

create table if not exists public.dm_undo_requests (
  id text primary key check (char_length(id) between 1 and 200),
  campaign_id text not null references public.shared_campaigns (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  group_id text not null check (char_length(group_id) between 1 and 200),
  edit_ids text[] not null check (cardinality(edit_ids) between 1 and 200),
  reason text not null check (char_length(reason) between 1 and 2000),
  created_at timestamptz not null default now()
);

comment on table public.dm_undo_requests is
  'A player asks the DM to undo DM changes. Insert through request_dm_undo only.';

create table if not exists public.dm_undo_decisions (
  request_id text primary key references public.dm_undo_requests (id) on delete cascade,
  decided_by uuid not null references auth.users (id) on delete cascade,
  accepted boolean not null,
  reply text not null default '' check (char_length(reply) <= 2000),
  created_at timestamptz not null default now()
);

comment on table public.dm_undo_decisions is
  'The DM or a co-DM accepts or rejects an undo request. Insert through decide_dm_undo only.';

create table if not exists public.dm_undo_results (
  request_id text primary key references public.dm_undo_requests (id) on delete cascade,
  status text not null check (status in ('undone', 'blocked')),
  reason text not null default '' check (char_length(reason) <= 2000),
  created_at timestamptz not null default now()
);

comment on table public.dm_undo_results is
  'What the owner''s app did with an accepted undo. The primary key lets only one device do it.';

alter table public.dm_undo_requests enable row level security;
alter table public.dm_undo_requests force row level security;
alter table public.dm_undo_decisions enable row level security;
alter table public.dm_undo_decisions force row level security;
alter table public.dm_undo_results enable row level security;
alter table public.dm_undo_results force row level security;

drop policy if exists "Owner and DMs read undo requests" on public.dm_undo_requests;
create policy "Owner and DMs read undo requests"
  on public.dm_undo_requests for select
  to authenticated
  using ((select auth.uid()) = owner_id or public.is_campaign_dm(campaign_id));

drop policy if exists "Owner and DMs read undo decisions" on public.dm_undo_decisions;
create policy "Owner and DMs read undo decisions"
  on public.dm_undo_decisions for select
  to authenticated
  using (exists (select 1 from public.dm_undo_requests r where r.id = request_id));

drop policy if exists "Owner and DMs read undo results" on public.dm_undo_results;
create policy "Owner and DMs read undo results"
  on public.dm_undo_results for select
  to authenticated
  using (exists (select 1 from public.dm_undo_requests r where r.id = request_id));

drop policy if exists "Owner records undo results" on public.dm_undo_results;
create policy "Owner records undo results"
  on public.dm_undo_results for insert
  to authenticated
  with check (
    exists (
      select 1 from public.dm_undo_requests r
      join public.dm_undo_decisions d on d.request_id = r.id and d.accepted
      where r.id = request_id and r.owner_id = (select auth.uid())
    )
  );

-- The owner asks to undo applied DM changes from one group, with a reason.
create or replace function public.request_dm_undo(
  p_id text,
  p_campaign text,
  p_edits text[],
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_groups integer;
  v_found integer;
begin
  if char_length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'Write a reason for the DM';
  end if;
  if coalesce(cardinality(p_edits), 0) not between 1 and 200 then
    raise exception 'Pick between 1 and 200 changes';
  end if;
  select count(*), count(distinct e.group_id) into v_found, v_groups
  from public.dm_edits e
  where e.id = any (p_edits) and e.campaign_id = p_campaign
    and e.owner_id = (select auth.uid());
  if v_found <> cardinality(p_edits) then
    raise exception 'Only the character''s owner can ask to undo these changes';
  end if;
  if v_groups <> 1 then
    raise exception 'Pick changes from one group';
  end if;
  if exists (
    select 1 from public.dm_edits e
    left join public.dm_edit_results res on res.edit_id = e.id
    where e.id = any (p_edits) and coalesce(res.status, '') <> 'applied'
  ) then
    raise exception 'Only applied changes can be undone';
  end if;
  if exists (
    select 1 from public.dm_undo_requests r
    left join public.dm_undo_decisions d on d.request_id = r.id
    where r.edit_ids && p_edits and (d.request_id is null or d.accepted)
  ) then
    raise exception 'An undo request for this change is already open';
  end if;
  insert into public.dm_undo_requests (id, campaign_id, owner_id, group_id, edit_ids, reason)
  select p_id, p_campaign, (select auth.uid()), min(e.group_id), p_edits, trim(p_reason)
  from public.dm_edits e where e.id = any (p_edits);
end;
$$;

-- The DM or a co-DM accepts or rejects a request, with an optional reply. Once only.
create or replace function public.decide_dm_undo(p_request text, p_accept boolean, p_reply text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_campaign text;
begin
  select campaign_id into v_campaign from public.dm_undo_requests where id = p_request;
  if v_campaign is null or not public.is_campaign_dm(v_campaign) then
    raise exception 'Only the DM and co-DMs decide undo requests';
  end if;
  if exists (select 1 from public.dm_undo_decisions where request_id = p_request) then
    raise exception 'This request was already decided';
  end if;
  insert into public.dm_undo_decisions (request_id, decided_by, accepted, reply)
  values (p_request, (select auth.uid()), p_accept, coalesce(trim(p_reply), ''));
end;
$$;

revoke all on public.dm_undo_requests from anon;
revoke all on public.dm_undo_decisions from anon;
revoke all on public.dm_undo_results from anon;
revoke all on public.dm_undo_requests from authenticated;
revoke all on public.dm_undo_decisions from authenticated;
revoke all on public.dm_undo_results from authenticated;
grant select on public.dm_undo_requests to authenticated;
grant select on public.dm_undo_decisions to authenticated;
grant select, insert on public.dm_undo_results to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array[
    'request_dm_undo(text, text, text[], text)',
    'decide_dm_undo(text, boolean, text)'
  ] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('revoke all on function public.%s from anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;
