import { useEffect } from 'react';
import type { CampaignClock, ClockChange, DaySuggestion } from '../../engine/campaign-clock';
import { MAX_DAY } from '../../engine/clock';
import { clockGroupId, NOT_RESTORED } from '../../engine/commands/campaign-day';
import type { Campaign, LogEvent } from '../../engine/schema';
import {
  campaignClock,
  loadCampaignDays,
  queueClockChange,
  useCampaignDays,
} from '../../state/campaign-day';
import { isCampaignDm, usePartyState } from '../../state/party-store';
import { autoSync, useAccountSession } from '../../sync/service';

export const CAMPAIGN_DAY_ID = 'campaign-day';

export interface CampaignDayActions {
  clock: CampaignClock;
  isDm: boolean;
  /** Absent while signed out: the day shows, but nobody can be named as its author. */
  userId?: string;
  /** This account's own waiting suggestion. */
  mine?: DaySuggestion;
  /** Changes made here that the server has not seen yet. */
  waiting: number;
  error: string;
  nameOf: (userId: string) => string;
  act: (change: ClockChange) => void;
}

/** The shared day of a campaign and what this account may do with it. Undefined when unshared. */
export function useCampaignDay(
  campaign: Pick<Campaign, 'id' | 'shared' | 'role'> | undefined,
): CampaignDayActions | undefined {
  const days = useCampaignDays();
  const { members } = usePartyState();
  const { account } = useAccountSession();
  useEffect(() => {
    void loadCampaignDays();
  }, []);
  if (!campaign?.shared) return undefined;
  const clock = campaignClock(days, campaign.id);
  const userId = account?.id;
  const mine = clock.suggestions.find((row) => row.userId === userId);
  return {
    clock,
    isDm: campaign.role === 'dm' || isCampaignDm(members, campaign.id, userId),
    ...(userId ? { userId } : {}),
    ...(mine ? { mine } : {}),
    waiting: days.pending.filter((event) => event.campaignId === campaign.id).length,
    error: days.error,
    nameOf: (id) =>
      id === userId ? 'You' : members.find((member) => member.userId === id)?.name || 'A player',
    act: (change) => {
      if (!userId) return;
      void queueClockChange(campaign.id, userId, change).then(() => autoSync.syncNow());
    },
  };
}

/** The day a player's next suggestion starts from: their own waiting one, else today. */
export function nextDay({ clock, isDm, mine }: CampaignDayActions, days = 1): number {
  const base = Math.max(clock.day ?? 0, isDm ? 0 : (mine?.day ?? 0));
  return Math.min(MAX_DAY, base + days);
}

/** What the latest Undo could not give back to one character, in the words of its log. */
export function notRestored(
  events: readonly LogEvent[],
  clock: Pick<CampaignClock, 'changes'>,
): string | undefined {
  const last = clock.changes.at(-1);
  if (last?.kind !== 'undo') return undefined;
  return events.find(
    (event) =>
      event.dm?.groupId === clockGroupId(last.id) &&
      (event.text.includes('not restored') || event.text.includes(NOT_RESTORED)),
  )?.text;
}
