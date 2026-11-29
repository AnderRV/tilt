import { describe, expect, it } from 'vitest';
import { keyToDirection, swipeToDirection } from '../src/ui/input';

describe('input mapping', () => {
  it('maps arrows and WASD', () => {
    expect(keyToDirection('ArrowLeft')).toBe('left');
    expect(keyToDirection('w')).toBe('up');
    expect(keyToDirection('D')).toBe('right');
    expect(keyToDirection('x')).toBeNull();
  });
  it('maps swipes by dominant axis', () => {
    expect(swipeToDirection(-80, 10)).toBe('left');
    expect(swipeToDirection(5, 60)).toBe('down');
    expect(swipeToDirection(0, -40)).toBe('up');
    expect(swipeToDirection(10, 10)).toBeNull();
  });
});
