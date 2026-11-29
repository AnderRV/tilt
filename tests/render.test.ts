import { describe, expect, it } from 'vitest';
import { fromStrings, tilt } from '../src/engine/board';
import { SYMBOLS, slideOffsets } from '../src/ui/render';

describe('SYMBOLS', () => {
  it('gives each of the 8 colours a distinct symbol', () => {
    expect(new Set(SYMBOLS).size).toBe(8);
  });
});

describe('slideOffsets', () => {
  it('measures distance travelled per tile', () => {
    const b = fromStrings(['...G..B.', '........', '........', '........', '........', '..R.....', '........', '........']);
    expect(slideOffsets(b, tilt(b, 'left'), 'left')[0].slice(0, 2)).toEqual([3, 5]);
    expect(slideOffsets(b, tilt(b, 'right'), 'right')[0].slice(6)).toEqual([-3, -1]);
    const down = slideOffsets(b, tilt(b, 'down'), 'down');
    expect(down[7][2]).toBe(-2);
    expect(down[7][3]).toBe(-7);
    expect(slideOffsets(b, tilt(b, 'up'), 'up')[0][2]).toBe(5);
  });
});
