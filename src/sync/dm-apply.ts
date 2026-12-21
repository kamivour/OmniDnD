import { registry } from '../data/registry';
import { runDmEdit, undoDmChanges, type DmEditRun } from '../engine/commands/dm-edits';
import { appendEvent } from '../engine/commands/runner';
import { characterState, characterStore, type CharacterStore } from '../state/character-store';
import { flushPersistence } from '../state/persistence';
import { recordActivity } from '../state/activity-order';
import type { PartyProvider, RemoteDmEdit, RemoteUndoRequest } from './provider';

export const CHARACTER_GONE = 'The character is no longer in this campaign.';

/**
 * The owner's app applies waiting DM changes (M57 T5, D288), oldest first, through the normal
 * engine. Each result is claimed on the server before the change is kept, so two devices on
 * one account never apply the same change twice. Returns the edits with known results.
 */
export async function applyDmEdits(
  provider: Pick<PartyProvider, 'recordDmEditResult'>,
  me: string,
  edits: readonly RemoteDmEdit[],
  nameOf: (userId: string) => string,
  store: CharacterStore = characterStore,
): Promise<RemoteDmEdit[]> {
  const out = edits.map((edit) => ({ ...edit }));
  const waiting = out
    .filter((edit) => edit.ownerId === me && !edit.result)
    .sort((a, b) => a.seq - b.seq);
  let applied = false;
  for (const edit of waiting) {
    const run: DmEditRun = {
      id: edit.id,
      command: edit.command,
      payload: edit.payload,
      force: edit.force,
      realTime: edit.createdAt,
      dm: {
        byId: edit.authorId,
        by: nameOf(edit.authorId),
        groupId: edit.groupId,
        ...(edit.note ? { note: edit.note } : {}),
      },
    };
    const before = store.getState();
    const record = before.characters[edit.characterId];
    const state = characterState(before, edit.characterId);
    // Another device already applied it and the account sync brought the result here.
    if (record?.events.some((event) => event.id === edit.id)) {
      edit.result = { status: 'applied', reason: '' };
      await provider.recordDmEditResult(edit.id, 'applied', '').catch(() => false);
      continue;
    }
    const preview =
      state && !record?.build.partyOwner && state.build.campaignId === edit.campaignId
        ? runDmEdit(state, run, registry)
        : ({ result: 'blocked', reasons: [CHARACTER_GONE] } as const);
    const status = preview.result === 'ok' ? 'applied' : 'failed';
    const reason = preview.result === 'ok' ? '' : preview.reasons.join(' · ');
    const claimed = await provider.recordDmEditResult(edit.id, status, reason);
    if (!claimed) continue;
    edit.result = { status, reason };
    if (status !== 'applied') continue;
    // The player may have acted while the claim was in flight: run on the current state.
    const now = store.getState();
    const current = characterState(now, edit.characterId);
    const result = current ? runDmEdit(current, run, registry) : preview;
    if (result.result !== 'ok') continue;
    const events = now.characters[edit.characterId]?.events ?? [];
    const characters = {
      ...now.characters,
      [edit.characterId]: {
        build: result.next.build,
        live: result.next.live,
        events: appendEvent(events, result.event),
      },
    };
    // A DM change is the newest action, so Undo stops at it instead of reaching past it.
    store.setState({
      characters,
      activityOrder: recordActivity(
        { ...now, characters },
        { scope: 'character', characterId: edit.characterId, eventId: result.event.id },
      ),
    });
    applied = true;
  }
  if (applied && store === characterStore) await flushPersistence();
  return out;
}

/**
 * The owner's app carries out accepted undo requests (M58 T4), claiming each result before
 * keeping it. A change that something later touched is never reversed: it reports blocked.
 */
export async function applyDmUndos(
  provider: Pick<PartyProvider, 'recordDmUndoResult'>,
  me: string,
  requests: readonly RemoteUndoRequest[],
  edits: readonly RemoteDmEdit[],
  nameOf: (userId: string) => string,
  store: CharacterStore = characterStore,
): Promise<RemoteUndoRequest[]> {
  const out = requests.map((request) => ({ ...request }));
  let applied = false;
  for (const request of out) {
    if (request.ownerId !== me || !request.decision?.accepted || request.result) continue;
    const characterId = edits.find((edit) => edit.id === request.editIds[0])?.characterId;
    const eventId = `undo:${request.id}`;
    const options = {
      eventId,
      realTime: request.decision.at || new Date().toISOString(),
      dm: {
        byId: request.decision.by,
        by: nameOf(request.decision.by),
        groupId: request.groupId,
        ...(request.decision.reply ? { note: request.decision.reply } : {}),
      },
    };
    const before = store.getState();
    const record = characterId ? before.characters[characterId] : undefined;
    if (record?.events.some((event) => event.id === eventId)) {
      request.result = { status: 'undone', reason: '' };
      await provider.recordDmUndoResult(request.id, 'undone', '').catch(() => false);
      continue;
    }
    const state = characterId ? characterState(before, characterId) : undefined;
    const preview =
      state && record && !record.build.partyOwner
        ? undoDmChanges(state, record.events, request.editIds, options)
        : ({ result: 'blocked', reasons: [CHARACTER_GONE] } as const);
    const status = preview.result === 'ok' ? 'undone' : 'blocked';
    const reason = preview.result === 'ok' ? '' : preview.reasons.join(' · ');
    if (!(await provider.recordDmUndoResult(request.id, status, reason))) continue;
    request.result = { status, reason };
    if (status !== 'undone' || !characterId) continue;
    const now = store.getState();
    const current = characterState(now, characterId);
    const events = now.characters[characterId]?.events ?? [];
    const result = current ? undoDmChanges(current, events, request.editIds, options) : preview;
    if (result.result !== 'ok') continue;
    const characters = {
      ...now.characters,
      [characterId]: { build: result.next.build, live: result.next.live, events: result.events },
    };
    store.setState({
      characters,
      activityOrder: recordActivity(
        { ...now, characters },
        { scope: 'character', characterId, eventId },
      ),
    });
    applied = true;
  }
  if (applied && store === characterStore) await flushPersistence();
  return out;
}
