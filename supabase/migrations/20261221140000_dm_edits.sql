-- OmniDnD DM changes to party characters (milestone M57, D288). The DM and co-DMs send
-- changes as engine commands; the character's owner applies them in their own app and
-- records one result per change. Nobody updates or deletes either table, not even the DM:
-- rows leave only with the campaign.

create table if not exists public.dm_edits (
  id text primary key check (char_length(id) between 1 and 200),
  -- Server order. The owner's app applies changes in this order.
  seq bigint generated always as identity unique,
  campaign_id text not null references public.shared_campaigns (id) on delete cascade,
  character_id text not null check (char_length(character_id) between 1 and 200),
  owner_id uuid not null references auth.users (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  group_id text not null check (char_length(group_id) between 1 and 200),
  command text not null check (char_length(command) between 1 and 100),
  payload jsonb not null,
  force boolean not null default false,
  text text not null check (char_length(text) between 1 and 2000),
  note text not null default '' check (char_length(note) <= 2000),
  created_at timestamptz not null default now(),
  constraint dm_edit_payload_size check (octet_length(payload::text) <= 200000)
);

comment on table public.dm_edits is
  'Changes the DM or a co-DM sent for a member''s character. Insert through send_dm_edits only.';

create index if not exists dm_edits_owner on public.dm_edits (owner_id, seq);
create index if not exists dm_edits_campaign on public.dm_edits (campaign_id, seq);

create table if not exists public.dm_edit_results (
  edit_id text primary key references public.dm_edits (id) on delete cascade,
  status text not null check (status in ('applied', 'failed')),
  reason text not null default '' check (char_length(reason) <= 2000),
  created_at timestamptz not null default now()
);

comment on table public.dm_edit_results is
  'What the owner''s app did with each DM change. The primary key lets only one device apply it.';

alter table public.dm_edits enable row level security;
alter table public.dm_edits force row level security;
alter table public.dm_edit_results enable row level security;
alter table public.dm_edit_results force row level security;

drop policy if exists "Owner and DMs read DM changes" on public.dm_edits;
create policy "Owner and DMs read DM changes"
  on public.dm_edits for select
  to authenticated
  using ((select auth.uid()) = owner_id or public.is_campaign_dm(campaign_id));

drop policy if exists "Owner and DMs read results" on public.dm_edit_results;
create policy "Owner and DMs read results"
  on public.dm_edit_results for select
  to authenticated
  using (exists (select 1 from public.dm_edits e where e.id = edit_id));

drop policy if exists "Owner records results" on public.dm_edit_results;
create policy "Owner records results"
  on public.dm_edit_results for insert
  to authenticated
  with check (
    exists (
      select 1 from public.dm_edits e
      where e.id = edit_id and e.owner_id = (select auth.uid())
    )
  );

-- One group of changes for one character, kept in the order given.
create or replace function public.send_dm_edits(
  p_campaign text,
  p_character text,
  p_group text,
  p_note text,
  p_edits jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  if not public.is_campaign_dm(p_campaign) then
    raise exception 'Only the DM and co-DMs can change characters';
  end if;
  if not coalesce(
    (select dm_can_edit from public.shared_campaigns where id = p_campaign), false
  ) then
    raise exception 'The DM has turned off DM changes in this campaign';
  end if;
  select owner_id into v_owner from public.party_entities
  where campaign_id = p_campaign and entity_id = p_character and not deleted;
  if v_owner is null then
    raise exception 'That character is not in this campaign';
  end if;
  if v_owner = (select auth.uid()) then
    raise exception 'Change your own character directly';
  end if;
  if jsonb_typeof(p_edits) <> 'array' or jsonb_array_length(p_edits) not between 1 and 200 then
    raise exception 'Send between 1 and 200 changes at a time';
  end if;
  insert into public.dm_edits (
    id, campaign_id, character_id, owner_id, author_id, group_id, command, payload, force,
    text, note
  )
  select
    e.value ->> 'id', p_campaign, p_character, v_owner, (select auth.uid()), p_group,
    e.value ->> 'command', e.value -> 'payload', coalesce((e.value ->> 'force')::boolean, false),
    e.value ->> 'text', coalesce(p_note, '')
  from jsonb_array_elements(p_edits) with ordinality as e(value, n)
  order by e.n;
end;
$$;

revoke all on public.dm_edits from anon;
revoke all on public.dm_edit_results from anon;
revoke all on public.dm_edits from authenticated;
revoke all on public.dm_edit_results from authenticated;
grant select on public.dm_edits to authenticated;
grant select, insert on public.dm_edit_results to authenticated;

revoke all on function public.send_dm_edits(text, text, text, text, jsonb) from public;
revoke all on function public.send_dm_edits(text, text, text, text, jsonb) from anon;
grant execute on function public.send_dm_edits(text, text, text, text, jsonb) to authenticated;
