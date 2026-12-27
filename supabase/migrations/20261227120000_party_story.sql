-- Party members read the story, traits, appearance and Wishlist (D285, D286, D292). The trigger
-- from 20261117110000 still emptied the whole journal, so those sections never reached anyone.
-- Keep this list equal to publicJournal() in src/sync/party.ts; everything else stays private.
-- Existing rows fill in the next time their owner's app syncs.
create or replace function public.public_party_character()
returns trigger language plpgsql set search_path = '' as $$
declare
  v_journal jsonb := new.payload #> '{build,journal}';
  v_public jsonb := '{}'::jsonb;
begin
  if new.payload is not null then
    if jsonb_typeof(v_journal) = 'object' then
      select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into v_public
        from jsonb_each(v_journal)
        where key in ('backstory', 'personality', 'ideals', 'bonds', 'flaws', 'relationships',
          'appearance', 'wishlist');
    end if;
    new.payload := jsonb_set(jsonb_set(new.payload, '{build,journal}', v_public), '{events}', '[]'::jsonb);
  end if;
  return new;
end;
$$;
revoke all on function public.public_party_character() from public, anon, authenticated;
