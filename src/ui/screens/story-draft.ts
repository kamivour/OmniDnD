import type { StoryInput } from '../../engine/creation';

/** Story step text while creating a character; every field is a plain string. */
export type StoryDraft = Required<{ [K in keyof StoryInput]: string }>;

export const emptyStory = (): StoryDraft => ({
  backstory: '',
  personality: '',
  ideals: '',
  bonds: '',
  flaws: '',
});

export const storyIsBlank = (story: StoryDraft) =>
  Object.values(story).every((value) => value.trim() === '');
