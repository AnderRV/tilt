import { describe, expect, it } from 'vitest';
import { APP_NAME } from '../src/main';

describe('smoke', () => {
  it('names the app', () => {
    expect(APP_NAME).toBe('Tilt');
  });
});
