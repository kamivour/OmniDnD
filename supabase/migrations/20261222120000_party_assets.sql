-- OmniDnD party assets (milestone M60, D299, D300). Shared vehicles, treasury and loot are
-- stored as append-only events: "the boat took 12 damage", never "the boat has 48 HP".
-- Every app replays the events in server order, so two players acting at once never
-- overwrite each other. Members and DMs add events as themselves; nobody updates or
-- deletes them. Rows leave only with the campaign. Lock and DM-only rules are checked by
-- the replay in every app, so an event that breaks them shows as rejected in the history.

create table if not exists public.party_asset_events (
  id text primary key check (char_length(id) between 1 and 80),
  -- Server order. Every app replays events in this order.
  seq bigint generated always as identity unique,
  campaign_id text not null references public.shared_campaigns (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  change jsonb not null,
  created_at timestamptz not null default now(),
  constraint party_asset_change_object check (jsonb_typeof(change) = 'object'),
  constraint party_asset_change_size check (octet_length(change::text) <= 4000)
);

comment on table public.party_asset_events is
  'Append-only changes to a campaign''s shared vehicles, treasury and loot.';

create index if not exists party_asset_events_campaign
  on public.party_asset_events (campaign_id, seq);

alter table public.party_asset_events enable row level security;
alter table public.party_asset_events force row level security;

drop policy if exists "Members and DMs read party assets" on public.party_asset_events;
create policy "Members and DMs read party assets"
  on public.party_asset_events for select
  to authenticated
  using (public.is_campaign_member(campaign_id) or public.is_campaign_dm(campaign_id));

drop policy if exists "Members and DMs add party asset changes" on public.party_asset_events;
create policy "Members and DMs add party asset changes"
  on public.party_asset_events for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and (public.is_campaign_member(campaign_id) or public.is_campaign_dm(campaign_id))
  );

revoke all on public.party_asset_events from anon;
revoke all on public.party_asset_events from authenticated;
grant select on public.party_asset_events to authenticated;
grant insert (id, campaign_id, author_id, change) on public.party_asset_events to authenticated;

-- Other members' apps sync as soon as someone damages the boat or claims loot.
do $$
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime')
    and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='party_asset_events') then
    alter publication supabase_realtime add table public.party_asset_events;
  end if;
end;
$$;
