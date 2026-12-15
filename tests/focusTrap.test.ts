import { describe, expect, it } from 'vitest';
import { FocusTrap, RovingTabindex } from '../src/focusTrap';
import type { Focusable } from '../src/focusTrap';

function fake(id: string, extra: Partial<Focusable> = {}): Focusable & { focused: boolean } {
  const el = { id, focused: false, ...extra, focus() { el.focused = true; } };
  return el;
}

describe('focus trap', () => {
  it('cycles Tab and Shift+Tab within the container', () => {
    const items = [fake('a'), fake('b'), fake('c'), fake('hidden', { hidden: true })];
    const trap = new FocusTrap(() => items);
    trap.activate('a');
    expect(trap.handleKey('Tab', 'c')).toEqual({ action: 'focus', id: 'a' });
    expect(trap.handleKey('Shift+Tab', 'a')).toEqual({ action: 'focus', id: 'c' });
    expect(items[0]!.focused).toBe(true);
  });

  it('handles Escape and restore', () => {
    let escaped = false;
    const items = [fake('x'), fake('outside')];
    const trap = new FocusTrap(() => items, { onEscape: () => { escaped = true; } });
    trap.activate('outside');
    expect(trap.handleKey('Escape', 'x').action).toBe('escape');
    expect(escaped).toBe(true);
    expect(trap.deactivate()).toBe('outside');
  });
});

describe('roving tabindex', () => {
  it('moves with arrows, wrapping and Home/End', () => {
    const roving = new RovingTabindex(['one', 'two', 'three']);
    expect(roving.tabIndexFor('one')).toBe(0);
    expect(roving.handleKey('ArrowDown')).toBe('two');
    expect(roving.handleKey('End')).toBe('three');
    expect(roving.handleKey('ArrowDown')).toBe('one');
    expect(roving.handleKey('ArrowLeft')).toBe('one');
  });
});
