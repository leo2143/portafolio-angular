import {
  afterNextRender,
  ApplicationRef,
  computed,
  DOCUMENT,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { loadReaper } from '../reaper/reaper-clip';

export type Mode = 'professional' | 'casual';

const STORAGE_KEY = 'portfolio-mode';
/** When the blade reaches the page, in ms. Matches `cut-open` in styles.css. */
const BLADE_LANDS = 400;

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
  /** True while the Reaper cuts the professional page open. */
  readonly cutting = signal(false);
  private scythe = false;

  constructor() {
    afterNextRender(() => {
      if (this.read() === 'casual') this.apply('casual');
      delete this.document.documentElement.dataset['waiting'];
      this.sharpen();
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

  /** Brings the cut in while the page is idle. Without it the change is a plain wipe. */
  private sharpen(): void {
    const view = this.document.defaultView;
    const connection = (view?.navigator as { connection?: { saveData?: boolean } } | undefined)
      ?.connection;
    if (
      !view?.requestIdleCallback ||
      !this.document.startViewTransition ||
      connection?.saveData ||
      view.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    view.requestIdleCallback(() => {
      loadReaper('slash').then(
        () => (this.scythe = true),
        () => undefined,
      );
    });
  }

  /** The Reaper cuts the way into the informal mode; a diagonal wipe leads back. */
  private turnPage(mode: Mode): void {
    const root = this.document.documentElement;
    if (!this.document.startViewTransition) {
      this.apply(mode);
      return;
    }
    const cut = mode === 'casual' && this.scythe;
    const wipe = cut ? 'cut' : mode;
    root.dataset['wipe'] = wipe;
    // The new page makes its entrance once the blade has opened the old one.
    if (cut) root.dataset['hold'] = '';
    const release = () => delete root.dataset['hold'];
    const transition = this.document.startViewTransition(() => {
      this.apply(mode);
      this.cutting.set(cut);
      this.app.tick();
    });
    const clear = () => {
      release();
      if (root.dataset['wipe'] !== wipe) return;
      delete root.dataset['wipe'];
      this.cutting.set(false);
    };
    // A second switch or a hidden tab skips the animation, which is not an error here.
    transition.ready.then(() => setTimeout(release, BLADE_LANDS), release);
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
