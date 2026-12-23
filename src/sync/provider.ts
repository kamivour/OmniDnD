import type { ClockEvent } from '../engine/campaign-clock';
import type { AssetEvent } from '../engine/party-assets';
import type { SyncKind } from '../db/sync-metadata';
import type { CharacterLinkOwner } from './character-links';

export interface Account {
  id: string;
  email: string;
}

/** One campaign or character as the cloud stores it (`sync_entities`). */
export interface RemoteEntity {
  kind: SyncKind;
  entityId: string;
  /** Server-assigned; goes up by one on every accepted write. */
  revision: number;
  deleted: boolean;
  changedAt: string;
  schemaVersion: number;
  /** Campaign record, or `{ build, live, events }` for a character; null when deleted. */
  payload: unknown;
}

export interface PushEntity {
  kind: SyncKind;
  entityId: string;
  deleted: boolean;
  changedAt: string;
  schemaVersion: number;
  payload: unknown;
}

export type PushResult =
  | { result: 'ok'; revision: number }
  /** Someone else wrote first. `current` is the cloud row now, or null if it vanished. */
  | { result: 'conflict'; current: RemoteEntity | null };

export type SignInResult =
  | { result: 'ok'; account: Account }
  | { result: 'confirm-email' }
  | { result: 'error'; message: string };

/** Everything the app needs from a cloud backend. Supabase in production, a fake in tests. */
export interface SyncProvider extends PartyProvider {
  characterLinks?: CharacterLinkOwner;
  currentAccount(): Promise<Account | null>;
  signIn(email: string, password: string): Promise<SignInResult>;
  /** `displayName` is reserved with the account when the server supports it. */
  signUp(email: string, password: string, displayName?: string): Promise<SignInResult>;
  signOut(): Promise<void>;
  /** The signed-in account's display name, or null until one is chosen. */
  getDisplayName(): Promise<string | null>;
  /** Throws "That name is taken" when another account uses it, ignoring case. */
  setDisplayName(name: string): Promise<void>;
  /** Whether another account already uses this name; null when the server cannot tell yet. */
  displayNameAvailable(name: string): Promise<boolean | null>;
  /** The signed-in account's picture (a small JPEG data URL), or null for the default mask. */
  getAvatar(): Promise<string | null>;
  /** Save a picture, or clear it with null. Needs a display name first. */
  setAvatar(avatar: string | null): Promise<void>;
  /** Email a reset link that opens `redirectTo`. Never reveals whether the email has an account. */
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  /** Set a new password for the signed-in account (also used after a reset link). */
  updatePassword(password: string): Promise<void>;
  /** Permanently remove the signed-in account and its cloud data, then sign out. */
  deleteAccount(): Promise<void>;
  /** Every row the signed-in account owns, deletion markers included. */
  pull(): Promise<RemoteEntity[]>;
  /**
   * Write one entity only if the cloud still has `expectedRevision`
   * (null: the row must not exist yet).
   */
  push(entity: PushEntity, expectedRevision: number | null): Promise<PushResult>;
}

/** A shared campaign as the cloud stores it (`shared_campaigns`). */
export interface RemoteSharedCampaign {
  id: string;
  ownerId: string;
  revision: number;
  changedAt: string;
  schemaVersion: number;
  payload: unknown;
  /** DM and co-DMs may change members' characters (D288). Missing on older servers: treat as on. */
  dmCanEdit?: boolean;
}

/** A seat in a shared campaign. Co-DMs edit characters but never manage the campaign (D289). */
export type MemberRole = 'dm' | 'co_dm' | 'player';

export interface RemoteMember {
  campaignId: string;
  userId: string;
  role: MemberRole;
  /** Display name; empty when the member has not chosen one. */
  name: string;
  /** Small JPEG data URL; missing when the member has no picture. */
  avatar?: string;
}

/** One character in a shared campaign (`party_entities`). */
export interface RemotePartyEntity {
  campaignId: string;
  entityId: string;
  ownerId: string;
  revision: number;
  deleted: boolean;
  changedAt: string;
  schemaVersion: number;
  payload: unknown;
}

/** One engine command the DM or a co-DM ran on a member's character (D288). */
export interface DmEditInput {
  /** Also the log event id on the owner's side, so a change is never applied twice. */
  id: string;
  command: string;
  payload: unknown;
  /** The DM chose "Do anyway" on a warning. */
  force: boolean;
  text: string;
}

export interface DmEditGroup {
  campaignId: string;
  /** The owner's character id (the party entity id). */
  characterId: string;
  groupId: string;
  note: string;
  edits: DmEditInput[];
}

export type DmEditStatus = 'applied' | 'failed';

export interface RemoteDmEdit extends DmEditInput {
  /** Server order. */
  seq: number;
  campaignId: string;
  characterId: string;
  ownerId: string;
  authorId: string;
  groupId: string;
  note: string;
  createdAt: string;
  result?: { status: DmEditStatus; reason: string };
}

/** A party asset change as the server keeps it, with its server order (M60). */
export interface RemoteAssetEvent extends AssetEvent {
  seq: number;
}

/** A campaign day event as the server keeps it, with its server order (M61). */
export interface RemoteClockEvent extends ClockEvent {
  seq: number;
}

export type DmUndoStatus = 'undone' | 'blocked';

/** A player's request to undo DM changes from one group (M58, D291). */
export interface RemoteUndoRequest {
  id: string;
  campaignId: string;
  ownerId: string;
  groupId: string;
  editIds: string[];
  reason: string;
  createdAt: string;
  decision?: { accepted: boolean; reply: string; by: string; at: string };
  result?: { status: DmUndoStatus; reason: string };
}

/** Everything the signed-in account may see across its shared campaigns. */
export interface PartySnapshot {
  campaigns: RemoteSharedCampaign[];
  members: RemoteMember[];
  entities: RemotePartyEntity[];
}

export interface InvitePreview {
  campaignId: string;
  name: string;
  dmName: string | null;
  /** True when someone holds the DM seat, even without a display name. */
  hasDm: boolean;
  memberCount: number;
  alreadyMember: boolean;
}

export interface PartyPush {
  campaignId: string;
  entityId: string;
  deleted: boolean;
  changedAt: string;
  schemaVersion: number;
  payload: unknown;
}

/** Shared-campaign calls (M24). Row-level security decides what each account may do. */
export interface PartyProvider {
  requestJoin(campaignId: string, characterId: string, characterName: string): Promise<void>;
  listJoinRequests(): Promise<JoinRequest[]>;
  resolveJoinRequest(campaignId: string, userId: string, approve: boolean): Promise<void>;
  /** Make a campaign shared; the caller becomes its owner and first member. */
  shareCampaign(campaign: {
    id: string;
    role: 'dm' | 'player';
    changedAt: string;
    schemaVersion: number;
    payload: unknown;
  }): Promise<void>;
  /** Owner or DM: a new join code (7 days). Older codes stop working. */
  createInvite(campaignId: string): Promise<string>;
  revokeInvites(campaignId: string): Promise<void>;
  previewInvite(code: string): Promise<InvitePreview>;
  /** Join with a seat; returns the campaign id. DM fails with a clear message once taken. */
  joinCampaign(code: string, role?: 'dm' | 'player'): Promise<string>;
  /** Take the empty DM seat in a campaign you belong to. */
  claimDm(campaignId: string): Promise<void>;
  /** Step down as DM; you stay as a player. */
  releaseDm(campaignId: string): Promise<void>;
  leaveCampaign(campaignId: string): Promise<void>;
  removeMember(campaignId: string, userId: string): Promise<void>;
  setDm(campaignId: string, userId: string): Promise<void>;
  /** DM only: make a player a co-DM. */
  appointCoDm(campaignId: string, userId: string): Promise<void>;
  /** DM removes a co-DM, or a co-DM steps down; they become a player. */
  removeCoDm(campaignId: string, userId: string): Promise<void>;
  /** DM turns DM edits of members' characters on or off. */
  setDmCanEdit(campaignId: string, on: boolean): Promise<void>;
  /** DM or co-DM sends one group of changes for a member's character. */
  sendDmEdits(group: DmEditGroup): Promise<void>;
  /** DM changes this account may read (its own characters, or campaigns it DMs), oldest first. */
  pullDmEdits(): Promise<RemoteDmEdit[]>;
  /** Owner records what happened to a change. False when another device already did. */
  recordDmEditResult(editId: string, status: DmEditStatus, reason: string): Promise<boolean>;
  /** Owner asks the DM to undo applied changes from one group, with a reason. */
  requestDmUndo(request: {
    id: string;
    campaignId: string;
    editIds: string[];
    reason: string;
  }): Promise<void>;
  /** DM or co-DM accepts or rejects a request, once. */
  decideDmUndo(requestId: string, accept: boolean, reply: string): Promise<void>;
  /** Undo requests this account may read, oldest first, with decisions and results. */
  pullDmUndos(): Promise<RemoteUndoRequest[]>;
  /** Owner records what happened to an accepted undo. False when another device already did. */
  recordDmUndoResult(requestId: string, status: DmUndoStatus, reason: string): Promise<boolean>;
  /** Add party asset changes as this account, in order. An id already sent is skipped (M60). */
  sendAssetEvents(events: readonly AssetEvent[]): Promise<void>;
  /** Party asset changes of every campaign this account reads, in server order (M60). */
  pullAssetEvents(): Promise<RemoteAssetEvent[]>;
  /**
   * Add campaign day events as this account, in order; an id already sent is skipped (M61).
   * Returns the ids the server does not allow, such as a new day from someone no longer DM.
   */
  sendClockEvents(events: readonly ClockEvent[]): Promise<string[]>;
  /** Campaign day events of every campaign this account reads, in server order (M61). */
  pullClockEvents(): Promise<RemoteClockEvent[]>;
  pullParty(): Promise<PartySnapshot>;
  /** Write the campaign record (DM, or owner while nobody is DM). */
  pushSharedCampaign(campaign: {
    id: string;
    changedAt: string;
    schemaVersion: number;
    payload: unknown;
  }): Promise<void>;
  /** Write one of the caller's own characters. Last write wins: only its owner writes it. */
  pushPartyEntity(entity: PartyPush): Promise<void>;
  /** Call `onChange` when anything in the party changes. Returns the unsubscribe. */
  subscribeParty(onChange: () => void): () => void;
}

export interface JoinRequest {
  campaignId: string;
  userId: string;
  characterId: string;
  characterName: string;
  requesterName: string;
  status: 'pending' | 'approved' | 'declined';
}
