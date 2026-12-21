import { z } from 'zod';
import { inspirationLimit } from '../calc/campaign-rules';
import type { Command } from './runner';
import { block } from './shared';

const SetInspirationPayloadSchema = z.union([
  z.strictObject({ inspired: z.boolean() }),
  z.strictObject({ count: z.int().min(0).max(999) }),
]);

export type SetInspirationPayload = z.infer<typeof SetInspirationPayloadSchema>;

const target = (payload: SetInspirationPayload) =>
  'count' in payload ? payload.count : Number(payload.inspired);

/**
 * A player/DM choice. Without the campaign's stacking house rule (D287) a character holds 0 or 1.
 * Lowering is always allowed, so points kept after the rule is turned off can still be spent.
 */
export const setInspiration: Command<SetInspirationPayload> = {
  name: 'setInspiration',
  check: ({ campaign, live }, payload) => {
    const parsed = SetInspirationPayloadSchema.safeParse(payload);
    if (!parsed.success) return [block('Inspiration details are invalid')];
    const next = target(parsed.data);
    const limit = inspirationLimit(campaign);
    if (limit !== null && next > limit && next > (live.inspiration ?? 0))
      return [
        block(
          limit === 1
            ? 'Inspiration does not stack in this campaign'
            : `Inspiration is capped at ${limit} in this campaign`,
        ),
      ];
    return [];
  },
  apply: ({ live }, payload) => {
    const parsed = SetInspirationPayloadSchema.parse(payload);
    const next = target(parsed);
    live.inspiration = next;
    return 'count' in parsed ? `Inspiration ${next}` : `Inspiration ${next ? 'on' : 'off'}`;
  },
};
