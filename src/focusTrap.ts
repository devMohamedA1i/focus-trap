export interface Focusable {
  id: string;
  disabled?: boolean;
  hidden?: boolean;
  focus?: () => void;
}

export type TrapKey = 'Tab' | 'Shift+Tab' | 'Escape';

export interface TrapResult {
  action: 'focus' | 'escape' | 'none';
  id?: string;
}

export class FocusTrap {
  private previouslyFocused: string | null = null;
  private active = false;

  constructor(
    private getFocusable: () => Focusable[],
    private options: { onEscape?: () => void; initialFocusId?: string } = {},
  ) {}

  private enabled(): Focusable[] {
    return this.getFocusable().filter((el) => !el.disabled && !el.hidden);
  }

  activate(currentId?: string): Focusable | null {
    this.active = true;
    this.previouslyFocused = currentId ?? null;
    const items = this.enabled();
    const target =
      items.find((el) => el.id === this.options.initialFocusId) ?? items[0] ?? null;
    target?.focus?.();
    return target;
  }

  deactivate(restore = true): string | null {
    this.active = false;
    if (restore && this.previouslyFocused) {
      const items = this.getFocusable();
      items.find((el) => el.id === this.previouslyFocused)?.focus?.();
      return this.previouslyFocused;
    }
    return null;
  }

  isActive(): boolean {
    return this.active;
  }

  handleKey(key: TrapKey, currentId: string): TrapResult {
    if (!this.active) return { action: 'none' };
    if (key === 'Escape') {
      this.options.onEscape?.();
      return { action: 'escape' };
    }
    const items = this.enabled();
    if (!items.length) return { action: 'none' };
    const index = items.findIndex((el) => el.id === currentId);
    let next: Focusable;
    if (key === 'Tab') {
      next = items[(index + 1 + items.length) % items.length]!;
    } else {
      next = items[(index - 1 + items.length) % items.length]!;
    }
    next.focus?.();
    return { action: 'focus', id: next.id };
  }
}

export type RovingKey = 'ArrowDown' | 'ArrowRight' | 'ArrowUp' | 'ArrowLeft' | 'Home' | 'End';

export class RovingTabindex {
  constructor(
    private ids: string[],
    private activeIndex = 0,
    private orientation: 'horizontal' | 'vertical' | 'both' = 'vertical',
    private wrap = true,
  ) {}

  setIds(ids: string[]): void {
    this.ids = ids;
    if (this.activeIndex >= ids.length) this.activeIndex = Math.max(0, ids.length - 1);
  }

  get activeId(): string | undefined {
    return this.ids[this.activeIndex];
  }

  tabIndexFor(id: string): number {
    return id === this.activeId ? 0 : -1;
  }

  handleKey(key: RovingKey): string | undefined {
    const len = this.ids.length;
    if (!len) return undefined;
    const forward = key === 'ArrowDown' || key === 'ArrowRight';
    const backward = key === 'ArrowUp' || key === 'ArrowLeft';
    const verticalKeys: RovingKey[] = ['ArrowDown', 'ArrowUp'];
    const horizontalKeys: RovingKey[] = ['ArrowRight', 'ArrowLeft'];
    if (this.orientation === 'vertical' && horizontalKeys.includes(key)) return this.activeId;
    if (this.orientation === 'horizontal' && verticalKeys.includes(key)) return this.activeId;
    if (key === 'Home') this.activeIndex = 0;
    else if (key === 'End') this.activeIndex = len - 1;
    else if (forward) {
      this.activeIndex = this.wrap
        ? (this.activeIndex + 1) % len
        : Math.min(len - 1, this.activeIndex + 1);
    } else if (backward) {
      this.activeIndex = this.wrap
        ? (this.activeIndex - 1 + len) % len
        : Math.max(0, this.activeIndex - 1);
    }
    return this.activeId;
  }

  setActive(id: string): void {
    const idx = this.ids.indexOf(id);
    if (idx >= 0) this.activeIndex = idx;
  }
}
