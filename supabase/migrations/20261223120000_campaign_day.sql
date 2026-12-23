-- OmniDnD shared campaign day (milestone M61, D303). The day of a shared campaign is stored as
-- append-only events: the DM starts, sets or takes back a day; players suggest one. Every app
-- replays the events in server order and moves its owner's characters. The server allows only
-- the DM and co-DMs to add events that change the day or turn a suggestion down.

create table if not exists public.campaign_day_events (
  id text primary key check (char_length(id) between 1 and 80),
  -- Server order. Every app replays events in this order.
  seq bigint generated always as identity unique,
  campaign_id text not null references public.shared_campaigns (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  change jsonb not null,
  created_at timestamptz not null default now(),
  constraint campaign_day_change_object check (jsonb_typeof(change) = 'object'),
  constraint campaign_day_change_size check (octet_length(change::text) <= 500)
);

comment on table public.campaign_day_events is
  'Append-only changes to a campaign''s shared day, and the days players suggest.';

create index if not exists campaign_day_events_campaign
  on public.campaign_day_events (campaign_id, seq);

alter table public.campaign_day_events enable row level security;
alter table public.campaign_day_events force row level security;

drop policy if exists "Members and DMs read the campaign day" on public.campaign_day_events;
create policy "Members and DMs read the campaign day"
  on public.campaign_day_events for select
  to authenticated
  using (public.is_campaign_member(campaign_id) or public.is_campaign_dm(campaign_id));

drop policy if exists "Members suggest a day and DMs change it" on public.campaign_day_events;
create policy "Members suggest a day and DMs change it"
  on public.campaign_day_events for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and (
      public.is_campaign_dm(campaign_id)
      or (
        public.is_campaign_member(campaign_id)
        and coalesce(change ->> 'kind', '') in ('propose', 'cancel')
      )
    )
  );

revoke all on public.campaign_day_events from anon;
revoke all on public.campaign_day_events from authenticated;
grant select on public.campaign_day_events to authenticated;
grant insert (id, campaign_id, author_id, change) on public.campaign_day_events to authenticated;

-- Other members' apps sync as soon as the day moves or someone suggests one.
do $$
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime')
    and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='campaign_day_events') then
    alter publication supabase_realtime add table public.campaign_day_events;
  end if;
end;
$$;
