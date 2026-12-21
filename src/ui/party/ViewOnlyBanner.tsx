import { Copy, Eye, PencilLine } from 'lucide-react';
import { useNavigate } from 'react-router';
import { duplicateCharacter } from '../../engine/commands/management';
import { useManagement } from '../commands/useManagement';
import { dmEditsOn, isCampaignDm, usePartyState } from '../../state/party-store';
import { startDmEdit, useDmEdits } from '../../state/dm-edits';
import { useAccountSession } from '../../sync/service';

/** Shown on another player's character: nothing here changes it, but anyone can copy it. */
export function ViewOnlyBanner({
  characterId,
  characterName,
  ownerName,
  campaignId,
  ownerId,
}: {
  characterId: string;
  characterName: string;
  ownerName: string;
  /** Set for party copies: the DM and co-DMs may edit them (M57). */
  campaignId?: string;
  ownerId?: string;
}) {
  const navigate = useNavigate();
  const party = usePartyState();
  const { account } = useAccountSession();
  const unsent = useDmEdits().sessions[characterId]?.pending.length ?? 0;
  const canEdit =
    campaignId !== undefined &&
    isCampaignDm(party.members, campaignId, account?.id) &&
    dmEditsOn(party, campaignId) &&
    // Characters whose owner left the campaign stay as they were.
    party.members.some((m) => m.campaignId === campaignId && m.userId === ownerId);
  const { run, pending, confirmation } = useManagement();
  const copy = () => {
    const id = crypto.randomUUID();
    run(duplicateCharacter, { sourceId: characterId, id, name: `${characterName} (copy)` }, () =>
      navigate(`/characters/${encodeURIComponent(id)}`),
    );
  };
  return (
    <div
      role="note"
      aria-label="View only"
      className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm"
    >
      <p className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-text-muted">
        <span className="inline-flex items-center gap-1 rounded-btn border border-border px-2 py-0.5 text-xs font-medium text-accent">
          <Eye size={13} aria-hidden /> View only
        </span>
        <span className="wrap-anywhere">{ownerName || 'Another player'}</span>
      </p>
      <button
        type="button"
        onClick={copy}
        disabled={pending}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-btn px-2 text-xs text-text-muted hover:bg-surface-2 hover:text-text disabled:opacity-40"
      >
        <Copy size={16} aria-hidden /> Duplicate to play
      </button>
      {canEdit && (
        <button
          type="button"
          onClick={() => void startDmEdit(characterId)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-btn border border-border px-3 text-xs hover:bg-surface-2"
        >
          <PencilLine size={16} aria-hidden />
          {unsent > 0 ? `Continue DM changes (${unsent})` : 'Edit as DM'}
        </button>
      )}
      {confirmation}
    </div>
  );
}
