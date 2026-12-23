import type { ClockEvent } from '../engine/campaign-clock';
import type { AssetEvent } from '../engine/party-assets';
import { avatarProblem } from './avatar';
import { cleanName, NAME_TAKEN, nameKey, nameProblem } from './display-name';
import type {
  Account,
  InvitePreview,
  JoinRequest,
  PartyPush,
  PartySnapshot,
  PushEntity,
  PushResult,
  RemoteEntity,
  RemoteMember,
  RemotePartyEntity,
  RemoteSharedCampaign,
  RemoteDmEdit,
  DmEditGroup,
  DmEditStatus,
  DmUndoStatus,
  RemoteUndoRequest,
  RemoteAssetEvent,
  RemoteClockEvent,
  SignInResult,
  SyncProvider,
  MemberRole,
} from './provider';

/**
 * In-memory cloud with the same rules as the Supabase schema: rows belong to one account,
 * revisions start at 1 and rise by one per write, and a write with a stale revision fails.
 * Several providers can share one `MemoryCloud` to act as separate devices.
 */
export class MemoryCloud {
  readonly accounts = new Map<string, { account: Account; password: string }>();
  readonly rows = new Map<string, RemoteEntity>();
  /** Display names by account id. */
  readonly names = new Map<string, string>();
  /** Profile pictures by account id. */
  readonly avatars = new Map<string, string>();
  /** Emails that asked for a password reset link. */
  readonly resetRequests: string[] = [];

  /** Shared campaigns, members, invites and party characters (M24), with the same rules as the SQL. */
  readonly shared = new Map<string, RemoteSharedCampaign>();
  readonly members: { campaignId: string; userId: string; role: MemberRole }[] = [];
  readonly invites: { code: string; campaignId: string; expired: boolean; revoked: boolean }[] = [];
  readonly party = new Map<string, RemotePartyEntity>();
  readonly partyListeners = new Set<() => void>();
  readonly joinRequests = new Map<string, JoinRequest>();
  /** DM changes and their results (M57); nobody edits or deletes them. */
  readonly dmEdits: RemoteDmEdit[] = [];
  readonly dmUndos: RemoteUndoRequest[] = [];
  /** Party asset changes (M60), append-only. */
  readonly assetEvents: RemoteAssetEvent[] = [];
  readonly clockEvents: RemoteClockEvent[] = [];
  private nextCode = 1;

  key(accountId: string, kind: string, entityId: string) {
    return `${accountId}|${kind}|${entityId}`;
  }

  newCode() {
    return `CODE${String(this.nextCode++).padStart(8, '0')}`;
  }

  notifyParty() {
    for (const listener of [...this.partyListeners]) listener();
  }
}

export class MemoryProvider implements SyncProvider {
  private account: Account | null = null;

  readonly cloud: MemoryCloud;

  constructor(cloud: MemoryCloud) {
    this.cloud = cloud;
  }

  currentAccount() {
    return Promise.resolve(this.account);
  }

  signUp(email: string, password: string, displayName?: string): Promise<SignInResult> {
    const key = email.trim().toLowerCase();
    if (this.cloud.accounts.has(key))
      return Promise.resolve({ result: 'error', message: 'An account with this email exists.' });
    if (displayName !== undefined) {
      const problem = nameProblem(displayName) ?? (this.nameTaken(displayName) ? NAME_TAKEN : null);
      if (problem) return Promise.resolve({ result: 'error', message: problem });
    }
    const account = { id: `user-${this.cloud.accounts.size + 1}`, email: key };
    this.cloud.accounts.set(key, { account, password });
    if (displayName !== undefined) this.cloud.names.set(account.id, cleanName(displayName));
    this.account = account;
    return Promise.resolve({ result: 'ok', account });
  }

  /** True when an account other than `self` uses the name, ignoring case. */
  private nameTaken(name: string, self?: string) {
    return [...this.cloud.names].some(
      ([id, used]) => id !== self && nameKey(used) === nameKey(name),
    );
  }

  displayNameAvailable(name: string) {
    return Promise.resolve(!this.nameTaken(name, this.account?.id));
  }

  signIn(email: string, password: string): Promise<SignInResult> {
    const saved = this.cloud.accounts.get(email.trim().toLowerCase());
    if (!saved || saved.password !== password)
      return Promise.resolve({ result: 'error', message: 'Wrong email or password.' });
    this.account = saved.account;
    return Promise.resolve({ result: 'ok', account: saved.account });
  }

  signOut() {
    this.account = null;
    return Promise.resolve();
  }

  getDisplayName() {
    return Promise.resolve(this.cloud.names.get(this.require().id) ?? null);
  }

  setDisplayName(name: string) {
    const id = this.require().id;
    const problem = nameProblem(name) ?? (this.nameTaken(name, id) ? NAME_TAKEN : null);
    if (problem) return Promise.reject(new Error(problem));
    this.cloud.names.set(id, cleanName(name));
    return Promise.resolve();
  }

  getAvatar() {
    return Promise.resolve(this.cloud.avatars.get(this.require().id) ?? null);
  }

  setAvatar(avatar: string | null) {
    const id = this.require().id;
    const problem =
      avatarProblem(avatar) ?? (this.cloud.names.has(id) ? null : 'Choose a display name first.');
    if (problem) return Promise.reject(new Error(problem));
    if (avatar) this.cloud.avatars.set(id, avatar);
    else this.cloud.avatars.delete(id);
    return Promise.resolve();
  }

  deleteAccount() {
    const account = this.require();
    this.cloud.accounts.delete(account.email);
    this.cloud.names.delete(account.id);
    this.cloud.avatars.delete(account.id);
    for (const key of [...this.cloud.rows.keys()])
      if (key.startsWith(`${account.id}|`)) this.cloud.rows.delete(key);
    this.account = null;
    return Promise.resolve();
  }

  requestPasswordReset(email: string, redirectTo?: string) {
    void redirectTo;
    this.cloud.resetRequests.push(email.trim().toLowerCase());
    return Promise.resolve();
  }

  updatePassword(password: string) {
    if (password.length < 8) return Promise.reject(new Error('Use at least 8 characters.'));
    const account = this.require();
    const saved = this.cloud.accounts.get(account.email);
    if (saved) saved.password = password;
    return Promise.resolve();
  }

  pull(): Promise<RemoteEntity[]> {
    const account = this.require();
    const prefix = `${account.id}|`;
    return Promise.resolve(
      [...this.cloud.rows.entries()]
        .filter(([key]) => key.startsWith(prefix))
        .map(([, row]) => structuredClone(row)),
    );
  }

  push(entity: PushEntity, expectedRevision: number | null): Promise<PushResult> {
    const account = this.require();
    const key = this.cloud.key(account.id, entity.kind, entity.entityId);
    const current = this.cloud.rows.get(key);
    if ((current?.revision ?? null) !== expectedRevision)
      return Promise.resolve({
        result: 'conflict',
        current: current ? structuredClone(current) : null,
      });
    const revision = (current?.revision ?? 0) + 1;
    this.cloud.rows.set(key, { ...structuredClone(entity), revision });
    return Promise.resolve({ result: 'ok', revision });
  }

  // ---- Shared campaigns (M24) ----

  private member(campaignId: string, userId = this.require().id) {
    return this.cloud.members.find((m) => m.campaignId === campaignId && m.userId === userId);
  }

  private isOwnerOrDm(campaignId: string) {
    return (
      this.cloud.shared.get(campaignId)?.ownerId === this.require().id ||
      this.member(campaignId)?.role === 'dm'
    );
  }

  private canEditCampaign(campaignId: string) {
    if (this.member(campaignId)?.role === 'dm') return true;
    const hasDm = this.cloud.members.some((m) => m.campaignId === campaignId && m.role === 'dm');
    return this.cloud.shared.get(campaignId)?.ownerId === this.require().id && !hasDm;
  }

  shareCampaign(campaign: Parameters<SyncProvider['shareCampaign']>[0]) {
    const me = this.require().id;
    if (this.cloud.shared.has(campaign.id)) return Promise.reject(new Error('Already shared'));
    this.cloud.shared.set(campaign.id, {
      id: campaign.id,
      ownerId: me,
      revision: 1,
      changedAt: campaign.changedAt,
      schemaVersion: campaign.schemaVersion,
      payload: structuredClone(campaign.payload),
      dmCanEdit: true,
    });
    this.cloud.members.push({ campaignId: campaign.id, userId: me, role: campaign.role });
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  createInvite(campaignId: string) {
    if (!this.isOwnerOrDm(campaignId))
      return Promise.reject(new Error('Only the owner or the DM can invite'));
    for (const invite of this.cloud.invites)
      if (invite.campaignId === campaignId) invite.revoked = true;
    const code = this.cloud.newCode();
    this.cloud.invites.push({ code, campaignId, expired: false, revoked: false });
    return Promise.resolve(code);
  }

  requestJoin(campaignId: string, characterId: string, characterName: string) {
    const userId = this.require().id;
    if (!this.cloud.shared.has(campaignId))
      return Promise.reject(new Error('This campaign is not available for requests'));
    if (this.member(campaignId)) return Promise.reject(new Error('You are already a member'));
    if (!characterName.trim() || characterName.trim().length > 200 || characterId.length > 200)
      return Promise.reject(new Error('Character details are invalid'));
    const key = `${campaignId}|${userId}`;
    if (
      this.cloud.joinRequests.get(key)?.status !== 'pending' &&
      [...this.cloud.joinRequests.values()].filter(
        (r) => r.userId === userId && r.status === 'pending',
      ).length >= 20
    )
      return Promise.reject(new Error('Resolve your pending requests before sending more'));
    this.cloud.joinRequests.set(key, {
      campaignId,
      userId,
      characterId,
      characterName: characterName.trim(),
      requesterName: this.cloud.names.get(userId) ?? 'Player',
      status: 'pending',
    });
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  listJoinRequests(): Promise<JoinRequest[]> {
    const me = this.require().id;
    return Promise.resolve(
      structuredClone(
        [...this.cloud.joinRequests.values()].filter(
          (r) => r.userId === me || this.isOwnerOrDm(r.campaignId),
        ),
      ),
    );
  }

  resolveJoinRequest(campaignId: string, userId: string, approve: boolean) {
    if (!this.isOwnerOrDm(campaignId))
      return Promise.reject(new Error('Only the owner or DM can review requests'));
    const request = this.cloud.joinRequests.get(`${campaignId}|${userId}`);
    if (request?.status === (approve ? 'approved' : 'declined')) return Promise.resolve();
    if (!request || request.status !== 'pending')
      return Promise.reject(new Error('This request has already been reviewed'));
    request.status = approve ? 'approved' : 'declined';
    if (approve && !this.member(campaignId, userId))
      this.cloud.members.push({ campaignId, userId, role: 'player' });
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  revokeInvites(campaignId: string) {
    if (!this.isOwnerOrDm(campaignId))
      return Promise.reject(new Error('Only the owner or the DM can revoke invites'));
    for (const invite of this.cloud.invites)
      if (invite.campaignId === campaignId) invite.revoked = true;
    return Promise.resolve();
  }

  private invite(code: string) {
    this.require();
    const found = this.cloud.invites.find(
      (invite) => invite.code === code.trim().toUpperCase() && !invite.revoked && !invite.expired,
    );
    if (!found) throw new Error('This invite is not valid');
    return found;
  }

  previewInvite(code: string): Promise<InvitePreview> {
    try {
      const { campaignId } = this.invite(code);
      const campaign = this.cloud.shared.get(campaignId);
      const dm = this.cloud.members.find((m) => m.campaignId === campaignId && m.role === 'dm');
      const payload = campaign?.payload as { name?: string } | undefined;
      return Promise.resolve({
        campaignId,
        name: payload?.name ?? '',
        dmName: dm ? (this.cloud.names.get(dm.userId) ?? null) : null,
        hasDm: !!dm,
        memberCount: this.cloud.members.filter((m) => m.campaignId === campaignId).length,
        alreadyMember: !!this.member(campaignId),
      });
    } catch (cause) {
      return Promise.reject(cause as Error);
    }
  }

  joinCampaign(code: string, role: 'dm' | 'player' = 'player') {
    try {
      const { campaignId } = this.invite(code);
      // Same order as the server: a taken DM seat refuses before membership changes.
      if (role === 'dm') this.seatFree(campaignId);
      if (!this.member(campaignId))
        this.cloud.members.push({ campaignId, userId: this.require().id, role: 'player' });
      if (role === 'dm') this.member(campaignId)!.role = 'dm';
      this.cloud.notifyParty();
      return Promise.resolve(campaignId);
    } catch (cause) {
      return Promise.reject(cause as Error);
    }
  }

  /** Throws when someone else holds the DM seat. */
  private seatFree(campaignId: string) {
    const dm = this.cloud.members.find((m) => m.campaignId === campaignId && m.role === 'dm');
    if (dm && dm.userId !== this.require().id)
      throw new Error(
        `The DM seat is taken by ${this.cloud.names.get(dm.userId) ?? 'another member'}`,
      );
  }

  claimDm(campaignId: string) {
    try {
      const me = this.member(campaignId);
      if (!me) throw new Error('Join this campaign first');
      this.seatFree(campaignId);
      me.role = 'dm';
      this.cloud.notifyParty();
      return Promise.resolve();
    } catch (cause) {
      return Promise.reject(cause as Error);
    }
  }

  releaseDm(campaignId: string) {
    const me = this.member(campaignId);
    if (me?.role === 'dm') me.role = 'player';
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  leaveCampaign(campaignId: string) {
    const me = this.require().id;
    const at = this.cloud.members.findIndex((m) => m.campaignId === campaignId && m.userId === me);
    if (at >= 0) this.cloud.members.splice(at, 1);
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  removeMember(campaignId: string, userId: string) {
    if (userId === this.require().id)
      return Promise.reject(new Error('Use leave to leave a campaign'));
    if (!this.isOwnerOrDm(campaignId))
      return Promise.reject(new Error('Only the owner or the DM can remove members'));
    if (this.cloud.shared.get(campaignId)?.ownerId === userId)
      return Promise.reject(new Error('The owner cannot be removed'));
    const at = this.cloud.members.findIndex(
      (m) => m.campaignId === campaignId && m.userId === userId,
    );
    if (at >= 0) this.cloud.members.splice(at, 1);
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  setDm(campaignId: string, userId: string) {
    if (!this.isOwnerOrDm(campaignId))
      return Promise.reject(new Error('Only the owner or the DM can hand over the DM role'));
    const target = this.member(campaignId, userId);
    if (!target) return Promise.reject(new Error('That person is not in this campaign'));
    for (const m of this.cloud.members)
      if (m.campaignId === campaignId && m.role === 'dm') m.role = 'player';
    target.role = 'dm';
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  appointCoDm(campaignId: string, userId: string) {
    if (this.member(campaignId)?.role !== 'dm')
      return Promise.reject(new Error('Only the DM can appoint co-DMs'));
    const target = this.member(campaignId, userId);
    if (target?.role !== 'player')
      return Promise.reject(new Error('That person is not a player in this campaign'));
    target.role = 'co_dm';
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  removeCoDm(campaignId: string, userId: string) {
    if (userId !== this.require().id && this.member(campaignId)?.role !== 'dm')
      return Promise.reject(new Error('Only the DM can remove a co-DM'));
    const target = this.member(campaignId, userId);
    if (target?.role === 'co_dm') target.role = 'player';
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  setDmCanEdit(campaignId: string, on: boolean) {
    if (this.member(campaignId)?.role !== 'dm')
      return Promise.reject(new Error('Only the DM can change who edits characters'));
    const shared = this.cloud.shared.get(campaignId);
    if (shared) shared.dmCanEdit = on;
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  sendDmEdits(group: DmEditGroup) {
    const me = this.require().id;
    const role = this.member(group.campaignId)?.role;
    if (role !== 'dm' && role !== 'co_dm')
      return Promise.reject(new Error('Only the DM and co-DMs can change characters'));
    if (this.cloud.shared.get(group.campaignId)?.dmCanEdit === false)
      return Promise.reject(new Error('The DM has turned off DM changes in this campaign'));
    const entity = this.cloud.party.get(`${group.campaignId}|${group.characterId}`);
    if (!entity || entity.deleted)
      return Promise.reject(new Error('That character is not in this campaign'));
    if (entity.ownerId === me)
      return Promise.reject(new Error('Change your own character directly'));
    if (group.edits.length < 1 || group.edits.length > 200)
      return Promise.reject(new Error('Send between 1 and 200 changes at a time'));
    if (group.edits.some((edit) => this.cloud.dmEdits.some((row) => row.id === edit.id)))
      return Promise.reject(new Error('duplicate key value violates unique constraint'));
    const createdAt = new Date().toISOString();
    for (const edit of group.edits)
      this.cloud.dmEdits.push(
        structuredClone({
          ...edit,
          seq: this.cloud.dmEdits.length + 1,
          campaignId: group.campaignId,
          characterId: group.characterId,
          ownerId: entity.ownerId,
          authorId: me,
          groupId: group.groupId,
          note: group.note,
          createdAt,
        }),
      );
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  pullDmEdits(): Promise<RemoteDmEdit[]> {
    const me = this.require().id;
    return Promise.resolve(
      structuredClone(
        this.cloud.dmEdits.filter((edit) => {
          const role = this.member(edit.campaignId)?.role;
          return edit.ownerId === me || role === 'dm' || role === 'co_dm';
        }),
      ),
    );
  }

  recordDmEditResult(editId: string, status: DmEditStatus, reason: string) {
    const edit = this.cloud.dmEdits.find((row) => row.id === editId);
    if (!edit || edit.ownerId !== this.require().id)
      return Promise.reject(new Error('Only the owner records results'));
    if (edit.result) return Promise.resolve(false);
    edit.result = { status, reason };
    this.cloud.notifyParty();
    return Promise.resolve(true);
  }

  requestDmUndo(request: { id: string; campaignId: string; editIds: string[]; reason: string }) {
    const me = this.require().id;
    if (!request.reason.trim()) return Promise.reject(new Error('Write a reason for the DM'));
    const edits = this.cloud.dmEdits.filter((edit) => request.editIds.includes(edit.id));
    if (
      edits.length !== request.editIds.length ||
      edits.some((edit) => edit.ownerId !== me || edit.campaignId !== request.campaignId)
    )
      return Promise.reject(new Error("Only the character's owner can ask to undo these changes"));
    const groups = new Set(edits.map((edit) => edit.groupId));
    if (groups.size !== 1) return Promise.reject(new Error('Pick changes from one group'));
    if (edits.some((edit) => edit.result?.status !== 'applied'))
      return Promise.reject(new Error('Only applied changes can be undone'));
    const open = this.cloud.dmUndos.some(
      (other) =>
        other.editIds.some((id) => request.editIds.includes(id)) &&
        (!other.decision || other.decision.accepted),
    );
    if (open) return Promise.reject(new Error('An undo request for this change is already open'));
    this.cloud.dmUndos.push({
      ...structuredClone(request),
      reason: request.reason.trim(),
      ownerId: me,
      groupId: edits[0]!.groupId,
      createdAt: new Date().toISOString(),
    });
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  decideDmUndo(requestId: string, accept: boolean, reply: string) {
    const request = this.cloud.dmUndos.find((row) => row.id === requestId);
    const role = request && this.member(request.campaignId)?.role;
    if (!request || (role !== 'dm' && role !== 'co_dm'))
      return Promise.reject(new Error('Only the DM and co-DMs decide undo requests'));
    if (request.decision) return Promise.reject(new Error('This request was already decided'));
    request.decision = {
      accepted: accept,
      reply: reply.trim(),
      by: this.require().id,
      at: new Date().toISOString(),
    };
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  pullDmUndos(): Promise<RemoteUndoRequest[]> {
    const me = this.require().id;
    return Promise.resolve(
      structuredClone(
        this.cloud.dmUndos.filter((row) => {
          const role = this.member(row.campaignId)?.role;
          return row.ownerId === me || role === 'dm' || role === 'co_dm';
        }),
      ),
    );
  }

  recordDmUndoResult(requestId: string, status: DmUndoStatus, reason: string) {
    const request = this.cloud.dmUndos.find((row) => row.id === requestId);
    if (!request || request.ownerId !== this.require().id || !request.decision?.accepted)
      return Promise.reject(new Error('Only the owner records an accepted undo'));
    if (request.result) return Promise.resolve(false);
    request.result = { status, reason };
    this.cloud.notifyParty();
    return Promise.resolve(true);
  }

  sendAssetEvents(events: readonly AssetEvent[]) {
    const me = this.require().id;
    for (const event of events) {
      if (event.authorId !== me || !this.member(event.campaignId))
        return Promise.reject(new Error('new row violates row-level security policy'));
      if (this.cloud.assetEvents.some((row) => row.id === event.id)) continue;
      this.cloud.assetEvents.push(
        structuredClone({ ...event, seq: this.cloud.assetEvents.length + 1 }),
      );
    }
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  pullAssetEvents(): Promise<RemoteAssetEvent[]> {
    return Promise.resolve(
      structuredClone(this.cloud.assetEvents.filter((event) => this.member(event.campaignId))),
    );
  }

  sendClockEvents(events: readonly ClockEvent[]) {
    const me = this.require().id;
    const refused: string[] = [];
    for (const event of events) {
      const role = event.authorId === me && this.member(event.campaignId)?.role;
      const suggests = event.change.kind === 'propose' || event.change.kind === 'cancel';
      if (!role || (role === 'player' && !suggests)) {
        refused.push(event.id);
        continue;
      }
      if (this.cloud.clockEvents.some((row) => row.id === event.id)) continue;
      this.cloud.clockEvents.push(
        structuredClone({ ...event, seq: this.cloud.clockEvents.length + 1 }),
      );
    }
    this.cloud.notifyParty();
    return Promise.resolve(refused);
  }

  pullClockEvents(): Promise<RemoteClockEvent[]> {
    return Promise.resolve(
      structuredClone(this.cloud.clockEvents.filter((event) => this.member(event.campaignId))),
    );
  }

  pullParty(): Promise<PartySnapshot> {
    const me = this.require().id;
    const mine = new Set(
      this.cloud.members.filter((m) => m.userId === me).map((m) => m.campaignId),
    );
    const members: RemoteMember[] = this.cloud.members
      .filter((m) => mine.has(m.campaignId))
      .map((m) => {
        const avatar = this.cloud.avatars.get(m.userId);
        return { ...m, name: this.cloud.names.get(m.userId) ?? '', ...(avatar ? { avatar } : {}) };
      });
    return Promise.resolve(
      structuredClone({
        campaigns: [...this.cloud.shared.values()].filter((c) => mine.has(c.id)),
        members,
        entities: [...this.cloud.party.values()].filter((e) => mine.has(e.campaignId)),
      }),
    );
  }

  pushSharedCampaign(campaign: Parameters<SyncProvider['pushSharedCampaign']>[0]) {
    const current = this.cloud.shared.get(campaign.id);
    if (!current || !this.canEditCampaign(campaign.id))
      return Promise.reject(new Error('You cannot change this campaign'));
    this.cloud.shared.set(campaign.id, {
      ...current,
      revision: current.revision + 1,
      changedAt: campaign.changedAt,
      schemaVersion: campaign.schemaVersion,
      payload: structuredClone(campaign.payload),
    });
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  pushPartyEntity(entity: PartyPush) {
    const me = this.require().id;
    if (!this.member(entity.campaignId))
      return Promise.reject(new Error('You are not in this campaign'));
    const key = `${entity.campaignId}|${entity.entityId}`;
    const current = this.cloud.party.get(key);
    if (current && current.ownerId !== me)
      return Promise.reject(new Error('Only the owner can change this character'));
    this.cloud.party.set(key, {
      ...structuredClone(entity),
      ownerId: me,
      revision: (current?.revision ?? 0) + 1,
    });
    this.cloud.notifyParty();
    return Promise.resolve();
  }

  subscribeParty(onChange: () => void) {
    this.cloud.partyListeners.add(onChange);
    return () => void this.cloud.partyListeners.delete(onChange);
  }

  private require(): Account {
    if (!this.account) throw new Error('Not signed in');
    return this.account;
  }
}
