import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
} from '@angular/core';

/** Sheets of drawings, read left to right and top to bottom. Width and height are of one drawing. */
const CLIPS = {
  idle: { columns: 10, rows: 6, seconds: 4.8, width: 293, height: 523 },
  wave: { columns: 8, rows: 3, seconds: 1.92, width: 293, height: 523 },
  lean: { columns: 8, rows: 2, seconds: 1.28, width: 444, height: 526 },
  rock: { columns: 6, rows: 6, seconds: 3.04, width: 444, height: 362 },
  slash: { columns: 4, rows: 5, seconds: 0.8, width: 816, height: 448 },
} as const;

export type ReaperClipName = keyof typeof CLIPS;

const loading = new Map<ReaperClipName, Promise<void>>();

export function reaperSheet(name: ReaperClipName): string {
  return `/soulsito/reaper-${name}.webp`;
}

async function decodeSheet(name: ReaperClipName): Promise<void> {
  const image = new Image();
  image.src = reaperSheet(name);
  await image.decode();
}

/** Fetches and decodes a sheet once. Rejects when it cannot be shown; asking again retries. */
export function loadReaper(name: ReaperClipName): Promise<void> {
  let sheet = loading.get(name);
  if (!sheet) {
    sheet = decodeSheet(name);
    loading.set(name, sheet);
    sheet.catch(() => loading.delete(name));
  }
  return sheet;
}

/** One animation of the brand's Reaper. It starts once its sheet is ready; the parent sets its height. */
@Component({
  selector: 'app-reaper-clip',
  template: '',
  host: {
    'aria-hidden': 'true',
    '[class.ready]': 'ready()',
    '[class.once]': 'once()',
    '[style.aspect-ratio]': 'clip().width + "/" + clip().height',
    '[style.--columns]': 'clip().columns',
    '[style.--rows]': 'clip().rows',
    '[style.--seconds]': 'clip().seconds + "s"',
    '[style.background-image]': 'picture()',
    '(animationend)': '$event.animationName.endsWith("down") && done.emit()',
  },
  styles: `
    :host {
      display: block;
      background: 0 0 / 100% 100% no-repeat;
    }
    :host(.ready) {
      background-size: calc(var(--columns) * 100%) calc(var(--rows) * 100%);
      animation:
        across calc(var(--seconds) / var(--rows)) steps(var(--columns), jump-none) infinite,
        down var(--seconds) steps(var(--rows), jump-none) infinite;
    }
    :host(.ready.once) {
      animation-iteration-count: var(--rows), 1;
      animation-fill-mode: forwards;
    }
    @keyframes across {
      to {
        background-position-x: 100%;
      }
    }
    @keyframes down {
      to {
        background-position-y: 100%;
      }
    }
  `,
})
export class ReaperClip {
  readonly name = input.required<ReaperClipName>();
  /** Plays a single time and stays on the last drawing. */
  readonly once = input(false);
  /** A single drawing to show while the sheet loads. */
  readonly still = input<string>();
  readonly done = output<void>();

  protected readonly clip = computed(() => CLIPS[this.name()]);
  protected readonly ready = signal(false);
  protected readonly picture = computed(() => {
    const url = this.ready() ? reaperSheet(this.name()) : this.still();
    return url ? `url('${url}')` : null;
  });

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    effect(() => {
      const name = this.name();
      this.ready.set(false);
      loadReaper(name).then(
        () => name === this.name() && this.ready.set(true),
        () => undefined,
      );
    });
  }
}
