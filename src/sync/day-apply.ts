import { registry } from '../data/registry';
import { replayClock, type ClockEvent } from '../engine/campaign-clock';
import { followCampaignClock } from '../engine/commands/campaign-day';
import { recordActivity } from '../state/activity-order';
import { characterState, characterStore, type CharacterStore } from '../state/character-store';
import { flushPersistence } from '../state/persistence';

/**
 * The owner's app moves its own characters to the shared campaign day (M61, D303). Nothing is
 * claimed on the server: every device gets the same result with the same log ids, so it does
 * not matter which of a player's devices does it first.
 */
export async function applyCampaignDays(
  events: readonly ClockEvent[],
  nameOf: (userId: string) => string,
  store: CharacterStore = characterStore,
): Promise<void> {
  const campaigns = new Map<string, ClockEvent[]>();
  for (const event of events)
    campaigns.set(event.campaignId, [...(campaigns.get(event.campaignId) ?? []), event]);
  let applied = false;
  for (const [campaignId, own] of campaigns) {
    const clock = replayClock(own);
    if (clock.changes.length === 0) continue;
    for (const characterId of Object.keys(store.getState().characters)) {
      const now = store.getState();
      const record = now.characters[characterId]!;
      const state = characterState(now, characterId);
      if (!state || record.build.partyOwner || record.build.campaignId !== campaignId) continue;
      const result = followCampaignClock(state, record.events, clock, nameOf, registry);
      if (!result) continue;
      const characters = {
        ...now.characters,
        [characterId]: {
          build: result.next.build,
          live: result.next.live,
          events: result.events,
        },
      };
      // The day change is the newest action, so Undo stops at it instead of reaching past it.
      let { activityOrder } = now;
      for (const { id } of result.added)
        activityOrder = recordActivity(
          { ...now, characters, activityOrder },
          { scope: 'character', characterId, eventId: id },
        );
      store.setState({ characters, activityOrder });
      applied = true;
    }
  }
  if (applied && store === characterStore) await flushPersistence();
}
