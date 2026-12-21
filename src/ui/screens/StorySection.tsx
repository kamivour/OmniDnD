import { Field, inputClass } from '../components/fields';
import { SectionLabel } from '../components/SectionLabel';
import type { StoryDraft } from './story-draft';

/** Prompts in our own words; no rulebook trait tables (repo is public). */
const TRAITS: { key: Exclude<keyof StoryDraft, 'backstory'>; label: string; hint: string }[] = [
  {
    key: 'personality',
    label: 'Personality Traits',
    hint: 'How do they act around others? A habit, a manner of speech, a quirk.',
  },
  { key: 'ideals', label: 'Ideals', hint: 'What do they believe in or fight for?' },
  { key: 'bonds', label: 'Bonds', hint: 'A person, place or promise they would never abandon.' },
  { key: 'flaws', label: 'Flaws', hint: 'A weakness, fear or vice that gets them into trouble.' },
];

/** Optional Story step of creation (M56 T2): backstory first, the four traits folded below. */
export function StorySection({
  story,
  onChange,
}: {
  story: StoryDraft;
  onChange: (next: StoryDraft) => void;
}) {
  const set = (key: keyof StoryDraft) => (event: React.ChangeEvent<HTMLTextAreaElement>) =>
    onChange({ ...story, [key]: event.target.value });
  const traitsWritten = TRAITS.some(({ key }) => story[key].trim() !== '');
  return (
    <section aria-labelledby="nc-story" className="flex flex-col gap-3">
      <SectionLabel>
        <span id="nc-story">Story</span>
      </SectionLabel>
      <p className="text-sm text-text-muted">
        Optional. Write as much or as little as you like, or skip it and fill it in later on the
        Backstory screen.
      </p>
      <Field
        label="Backstory"
        htmlFor="nc-backstory"
        hint="Formatting: **bold**, *italic*, - lists."
      >
        <textarea
          id="nc-backstory"
          rows={6}
          value={story.backstory}
          onChange={set('backstory')}
          placeholder="Where did they grow up? Why did they leave? Who do they owe, and who owes them?"
          className={inputClass}
        />
      </Field>
      <details open={traitsWritten} className="rounded-card border border-border bg-surface p-3">
        <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-text">
          Personality, ideals, bonds and flaws
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {TRAITS.map(({ key, label, hint }) => (
            <Field key={key} label={label} htmlFor={`nc-${key}`} hint={hint}>
              <textarea
                id={`nc-${key}`}
                rows={2}
                value={story[key]}
                onChange={set(key)}
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      </details>
    </section>
  );
}
