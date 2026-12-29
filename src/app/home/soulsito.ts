import { Component, signal } from '@angular/core';
import { loadReaper, ReaperClip } from '../reaper/reaper-clip';

/** The brand's Reaper: strides in from the right, stands there and waves back. Fills its container. */
@Component({
  selector: 'app-soulsito',
  imports: [ReaperClip],
  template: `
    <div class="walker" aria-hidden="true"></div>
    <button
      type="button"
      class="standing"
      aria-label="Saludar a Soulsito, un segador con cuernos cuya guadaña termina en guitarra"
      (click)="wave()"
      (pointerenter)="$event.pointerType === 'mouse' && wave()"
    >
      @if (waving()) {
        <app-reaper-clip name="wave" [once]="true" (done)="waving.set(false)" />
      } @else {
        <app-reaper-clip name="idle" still="/soulsito/reaper-idle-still.webp" />
      }
    </button>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 7% 5px 5px 22%;
      display: grid;
      grid-template: 100% / 100%;
      overflow: clip;
    }
    .walker,
    .standing {
      grid-area: 1 / 1;
      justify-self: center;
      height: 100%;
    }
    .standing {
      padding: 0;
      border: 0;
      background: none;
      cursor: pointer;
      animation: wait 1.5s step-end backwards;
    }
    .standing:focus-visible {
      outline: 4px solid var(--ink);
      outline-offset: -4px;
    }
    app-reaper-clip {
      height: 100%;
    }
    @keyframes wait {
      from {
        opacity: 0;
      }
    }
    /* Eight frames side by side, 242 by 472 each. The sheet looks right, so it is mirrored. */
    .walker {
      aspect-ratio: 242 / 472;
      background: url('/soulsito/walk.webp') 0 0 / 800% 100%;
      opacity: 0;
      pointer-events: none;
      animation:
        step 0.45s 0.6s steps(8, jump-none) 2,
        stride 0.9s 0.6s ease-out;
    }
    @keyframes step {
      to {
        background-position-x: 100%;
      }
    }
    @keyframes stride {
      from {
        opacity: 1;
        transform: translateX(460px) scaleX(-1);
      }
      to {
        opacity: 1;
        transform: scaleX(-1);
      }
    }
    @media (max-width: 800px) {
      :host {
        inset: 10% 5px 5px;
      }
    }
  `,
})
export class Soulsito {
  protected readonly waving = signal(false);

  protected wave(): void {
    loadReaper('wave').then(
      () => this.waving.set(true),
      () => undefined,
    );
  }
}
