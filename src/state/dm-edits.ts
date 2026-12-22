import { useSyncExternalStore } from 'react';
import { createStore } from 'zustand/vanilla';
import { z } from 'zod';
import { registry } from '../data/registry';
import {
  commandNamed,
  DM_JOURNAL_BLOCKED,
  JOURNAL_COMMANDS,
  runDmEdit,
  UNKNOWN_CHANGE,
} from '../engine/commands/dm-edits';
import { appendEvent, runCommand, type Command, type RunResult } from '../engine/commands/runner';
import {
  CharacterBuildSchema,
  LiveStateSchema,
  LogEventSchema,
  type Campaign,
} from '../engine/schema';
import { database, parseStoredRecord, storedRecord } from '../db/database';
import { characterState, characterStore, type CharacterRecord } from './character-store';

/**
 * "Edit as DM" (M57 T3, D288). The DM changes a local preview of a member's character. Each
 * command is kept by name until Send; nothing reaches the owner before that. The preview is
 * always `base` (the last synced copy) with the unsent commands replayed on top.
 */

const PendingSchema = z.object({
  id: z.string().min(1),
  command: z.string().min(1),
  payload: z.unknown(),
  force: z.boolean(),
  text: z.string(),
  realTime: z.string(),
});

const SessionSchema = z.object({
  characterId: z.string().min(1),
  entityId: z.string().min(1),
  campaignId: z.string().min(1),
  ownerId: z.string().min(1),
  ownerName: z.string(),
  base: z.object({
    build: CharacterBuildSchema,
    live: LiveStateSchema,
    events: z.array(LogEventSchema),
  }),
  pending: z.array(PendingSchema),
  /** True while the character screens show this preview with the DM banner. */
  active: z.boolean(),
  /** Unsent changes that no longer fit after the owner's copy changed. */
  dropped: z.number().int().nonnegative(),
});

export type PendingDmEdit = z.infer<typeof PendingSchema>;
export type DmEditSession = z.infer<typeof SessionSchema>;

const SETTING = 'dmEdits';
const StoredSchema = z.record(z.string(), SessionSchema);

interface DmEditState {
  sessions: Record<string, DmEditSession>;
  loaded: boolean;
}

export const dmEditStore = createStore<DmEditState>(() => ({ sessions: {}, loaded: false }));

export const useDmEdits = (): DmEditState =>
  useSyncExternalStore(dmEditStore.subscribe, dmEditStore.getState);

/** The session shown in the character screens, if the DM is editing this character. */
export function activeDmSession(
  state: Pick<DmEditState, 'sessions'>,
  characterId: string | undefined,
): DmEditSession | undefined {
  const session = characterId ? state.sessions[characterId] : undefined;
  return session?.active ? session : undefined;
}

/** Previews (rests, level up, game time) run on the party copy while the DM edits it. */
export function editingAsDm(characterId: string): boolean {
  return activeDmSession(dmEditStore.getState(), characterId) !== undefined;
}

let loading: Promise<void> | undefined;

/** Reads unsent changes saved on this device; safe to call many times. */
export function loadDmEdits(): Promise<void> {
  loading ??= (async () => {
    try {
      const row = await database.settings.get(SETTING);
      const sessions = row ? parseStoredRecord(row, StoredSchema, 'DM changes').data : {};
      dmEditStore.setState({ sessions: { ...sessions, ...dmEditStore.getState().sessions } });
    } catch {
      // Unreadable saved sessions are dropped; the synced copies stay correct.
    } finally {
      dmEditStore.setState({ loaded: true });
    }
  })();
  return loading;
}

async function saveSessions(sessions: Record<string, DmEditSession>) {
  dmEditStore.setState({ sessions });
  await database.settings.put(storedRecord(SETTING, sessions));
}

/** The owner's character id for a cached copy, which may carry a collision alias. */
export function entityIdOf(cacheId: string, campaignId: string, ownerId: string): string {
  const prefix = `party:${campaignId}:${ownerId}:`;
  if (!cacheId.startsWith(prefix)) return cacheId;
  return cacheId.slice(prefix.length).replace(/(:view)+$/, '');
}

/** Base plus the unsent commands. Commands that no longer run are left out and counted. */
export function replayDmEdits(
  base: CharacterRecord,
  pending: readonly PendingDmEdit[],
  campaign: Campaign,
): { record: CharacterRecord; kept: PendingDmEdit[]; dropped: number } {
  let state = { campaign, build: base.build, live: base.live };
  let events = base.events;
  const kept: PendingDmEdit[] = [];
  for (const edit of pending) {
    const result = runDmEdit(state, edit, registry, { preview: true });
    if (result.result !== 'ok') continue;
    state = result.next;
    events = appendEvent(events, result.event);
    kept.push(edit);
  }
  return {
    record: { build: state.build, live: state.live, events },
    kept,
    dropped: pending.length - kept.length,
  };
}

/**
 * Party sync plans against the synced copies, not the previews. Before planning, swap each
 * preview for its base; after planning, replay unsent commands on whatever copy came back.
 */
export function withDmBases(
  characters: Record<string, CharacterRecord>,
  sessions: Record<string, DmEditSession>,
): Record<string, CharacterRecord> {
  const ids = Object.keys(sessions).filter((id) => characters[id]);
  if (ids.length === 0) return characters;
  const next = { ...characters };
  for (const id of ids) next[id] = sessions[id]!.base;
  return next;
}

export function rebaseDmSessions(
  characters: Record<string, CharacterRecord>,
  campaigns: Record<string, Campaign>,
  sessions: Record<string, DmEditSession>,
  previews: Record<string, CharacterRecord>,
): { characters: Record<string, CharacterRecord>; sessions: Record<string, DmEditSession> } {
  if (Object.keys(sessions).length === 0) return { characters, sessions };
  const nextCharacters = { ...characters };
  const nextSessions: Record<string, DmEditSession> = {};
  let changed = false;
  for (const [id, session] of Object.entries(sessions)) {
    const record = characters[id];
    const campaign = record && campaigns[record.build.campaignId];
    // The character left the party, or the campaign is gone: unsent changes go with it.
    if (!record?.build.partyOwner || !campaign) {
      changed = true;
      continue;
    }
    // The synced copy did not change: keep the preview as it is.
    const current = previews[id];
    if (record === session.base && current) {
      nextCharacters[id] = current;
      nextSessions[id] = session;
      continue;
    }
    changed = true;
    const { record: preview, kept, dropped } = replayDmEdits(record, session.pending, campaign);
    nextCharacters[id] = preview;
    nextSessions[id] = {
      ...session,
      base: record,
      pending: kept,
      ownerName: record.build.partyOwner.name,
      dropped: session.dropped + dropped,
    };
  }
  return { characters: nextCharacters, sessions: changed ? nextSessions : sessions };
}

/** Swap previews back in after a party sync plan; used by the party runner. */
export async function applyDmRebase(
  characters: Record<string, CharacterRecord>,
  campaigns: Record<string, Campaign>,
  previews: Record<string, CharacterRecord>,
): Promise<Record<string, CharacterRecord>> {
  const rebased = rebaseDmSessions(
    characters,
    campaigns,
    dmEditStore.getState().sessions,
    previews,
  );
  if (rebased.sessions !== dmEditStore.getState().sessions) await saveSessions(rebased.sessions);
  return rebased.characters;
}

/** Opens the character screens in DM edit mode; continues a saved session if there is one. */
export async function startDmEdit(characterId: string): Promise<void> {
  await loadDmEdits();
  const { sessions } = dmEditStore.getState();
  const record = characterStore.getState().characters[characterId];
  const owner = record?.build.partyOwner;
  if (!record || !owner) return;
  const existing = sessions[characterId];
  const session: DmEditSession = existing
    ? { ...existing, active: true }
    : {
        characterId,
        entityId: entityIdOf(characterId, record.build.campaignId, owner.userId),
        campaignId: record.build.campaignId,
        ownerId: owner.userId,
        ownerName: owner.name,
        base: record,
        pending: [],
        active: true,
        dropped: 0,
      };
  await saveSessions({ ...sessions, [characterId]: session });
}

/** Leaves edit mode. Unsent changes stay saved; with none, the session ends. */
export async function stopDmEdit(characterId: string): Promise<void> {
  const { sessions } = dmEditStore.getState();
  const session = sessions[characterId];
  if (!session) return;
  const next = { ...sessions };
  if (session.pending.length > 0) next[characterId] = { ...session, active: false, dropped: 0 };
  else delete next[characterId];
  await saveSessions(next);
}

/** Throws away unsent changes and shows the synced copy again. */
export async function discardDmEdit(characterId: string): Promise<void> {
  const { sessions } = dmEditStore.getState();
  const session = sessions[characterId];
  if (!session) return;
  restoreBase(session);
  const next = { ...sessions };
  delete next[characterId];
  await saveSessions(next);
}

function restoreBase(session: DmEditSession) {
  const { characters } = characterStore.getState();
  if (!characters[session.characterId]) return;
  characterStore.setState({ characters: { ...characters, [session.characterId]: session.base } });
}

/** Runs a command on the preview. Journal commands and unknown commands are refused. */
export function previewDmCommand<P>(
  characterId: string,
  command: Command<P>,
  payload: P,
  force: boolean,
): RunResult {
  const session = activeDmSession(dmEditStore.getState(), characterId);
  if (!session) return { result: 'blocked', reasons: ['Start editing as DM first.'] };
  if (JOURNAL_COMMANDS.has(command.name))
    return { result: 'blocked', reasons: [DM_JOURNAL_BLOCKED] };
  if (commandNamed(command.name) !== command)
    return { result: 'blocked', reasons: [UNKNOWN_CHANGE] };
  const store = characterStore.getState();
  const state = characterState(store, characterId);
  if (!state) return { result: 'blocked', reasons: ['Character not found'] };
  const realTime = new Date().toISOString();
  const result = runCommand(command, state, payload, registry, {
    eventId: crypto.randomUUID(),
    realTime,
    force,
    automation: store.automation,
    dmPreview: true,
  });
  if (result.result !== 'ok') return result;
  const record = store.characters[characterId]!;
  characterStore.setState({
    characters: {
      ...store.characters,
      [characterId]: {
        build: result.next.build,
        live: result.next.live,
        events: appendEvent(record.events, result.event),
      },
    },
  });
  const pending: PendingDmEdit = {
    id: result.event.id,
    command: command.name,
    payload: structuredClone(payload),
    force: force || result.event.override === true,
    text: result.event.text,
    realTime,
  };
  const { sessions } = dmEditStore.getState();
  void saveSessions({
    ...sessions,
    [characterId]: { ...session, pending: [...session.pending, pending] },
  });
  return result;
}

/** Takes back the last unsent change. */
export function undoDmPreview(characterId: string): { ok: boolean; text: string } {
  const session = activeDmSession(dmEditStore.getState(), characterId);
  const last = session?.pending.at(-1);
  if (!session || !last) return { ok: false, text: 'No unsent changes to undo' };
  const store = characterStore.getState();
  const campaign = store.campaigns[session.campaignId];
  if (!campaign) return { ok: false, text: 'Campaign not found' };
  const replayed = replayDmEdits(session.base, session.pending.slice(0, -1), campaign);
  characterStore.setState({
    characters: { ...store.characters, [characterId]: replayed.record },
  });
  void saveSessions({
    ...dmEditStore.getState().sessions,
    [characterId]: { ...session, pending: replayed.kept },
  });
  return { ok: true, text: `Undo: ${last.text}` };
}

/** Marks the group as sent: the preview returns to the synced copy until the owner applies it. */
export async function finishDmSend(characterId: string): Promise<void> {
  const { sessions } = dmEditStore.getState();
  const session = sessions[characterId];
  if (!session) return;
  restoreBase(session);
  const next = { ...sessions };
  delete next[characterId];
  await saveSessions(next);
}
