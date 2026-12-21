import { describe, expect, it } from 'vitest';
import { backstoryPreview } from './backstory-preview';

describe('backstoryPreview', () => {
  it('is empty for a missing or blank story', () => {
    expect(backstoryPreview(undefined)).toBe('');
    expect(backstoryPreview('  \n ')).toBe('');
  });

  it('drops markdown markers and joins lines', () => {
    expect(
      backstoryPreview(
        '# Early years\n\nRaised by **smugglers**.\n- left at 16\n[Port](https://x.y) _Vell_',
      ),
    ).toBe('Early years Raised by smugglers. left at 16 Port Vell');
  });
});
