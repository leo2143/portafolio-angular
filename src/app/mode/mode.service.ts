import {
  afterNextRender,
  ApplicationRef,
  computed,
  DOCUMENT,
  inject,
  Injectable,
  signal,
} from '@angular/core';

export type Mode = 'professional' | 'casual';

const STORAGE_KEY = 'portfolio-mode';

/**
 * Professional or informal reading of the same site. The server always renders
 * the professional one; a stored preference is applied once hydration is done.
 */
@Injectable({ providedIn: 'root' })
export class ModeService {
  private readonly document = inject(DOCUMENT);
  private readonly app = inject(ApplicationRef);
  private readonly current = signal<Mode>('professional');

  readonly mode = this.current.asReadonly();
  readonly casual = computed(() => this.current() === 'casual');

  constructor() {
    afterNextRender(() => {
      if (this.read() === 'casual') this.apply('casual');
      delete this.document.documentElement.dataset['waiting'];
    });
  }

  set(mode: Mode): void {
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Storage can be blocked; the switch still works for this visit.
    }
    this.turnPage(mode);
  }

  /** Shows the change as a diagonal wipe where the browser can, and at once elsewhere. */
  private turnPage(mode: Mode): void {
    const root = this.document.documentElement;
    if (!this.document.startViewTransition) {
      this.apply(mode);
      return;
    }
    root.dataset['wipe'] = mode;
    const transition = this.document.startViewTransition(() => {
      this.apply(mode);
      this.app.tick();
    });
    const clear = () => {
      if (root.dataset['wipe'] === mode) delete root.dataset['wipe'];
    };
    // A second switch or a hidden tab skips the animation, which is not an error here.
    transition.ready.catch(() => undefined);
    transition.finished.then(clear, clear);
  }

  private apply(mode: Mode): void {
    this.current.set(mode);
    this.document.documentElement.dataset['mode'] = mode;
  }

  private read(): string | null {
    try {
      return this.document.defaultView?.localStorage.getItem(STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }
}
