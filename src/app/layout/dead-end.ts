import { Component, inject } from '@angular/core';
import { ModeService } from '../mode/mode.service';
import { DarkScreen } from './dark-screen';

/**
 * An address with nothing in it. What is projected into it says so and shows the way out.
 * The professional mode adds a switched-off screen; the informal one, the Reaper looking for the page.
 */
@Component({
  selector: 'app-dead-end',
  imports: [DarkScreen],
  template: `
    <app-dark-screen />
    <div [class]="mode.casual() ? 'panel words' : ''">
      @if (mode.casual()) {
        <div class="art"></div>
      }
      <ng-content />
    </div>
    @if (mode.casual()) {
      <div class="panel road" aria-hidden="true">
        <div class="art"><div class="walker"></div></div>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .words {
      --fill: var(--gold);
      --b: var(--lean);
      padding: clamp(1.75rem, 2.8vw, 2.5rem) clamp(1.25rem, 4vw, 4rem) calc(var(--lean) + 0.5rem);
    }
    .panel {
      --lean: clamp(1.8rem, 5vw, 5rem);
    }
    .road {
      --t: var(--lean);
      --fill: var(--horn);
      height: clamp(260px, 34vh, 400px);
      margin-top: calc(0.8rem - var(--lean));
    }
    /* Hills far away and the ground he walks on. */
    .road .art {
      background-image:
        linear-gradient(var(--ink), var(--ink)), linear-gradient(#a5c28d, #a5c28d),
        radial-gradient(60% 90% at 22% 100%, #7480bd 99%, transparent),
        radial-gradient(50% 70% at 76% 100%, #7f8bc9 99%, transparent);
      background-position:
        0 calc(100% - 3rem),
        0 100%,
        0 calc(100% - 3rem),
        0 calc(100% - 3rem);
      background-repeat: no-repeat;
      background-size:
        100% 5px,
        100% 3rem,
        100% 60%,
        100% 60%;
    }
    /* Eight frames side by side, 242 by 472 each. */
    .walker {
      position: absolute;
      bottom: 1.6rem;
      left: 0;
      height: 72%;
      aspect-ratio: 242 / 472;
      background: url('/soulsito/walk.webp') 0 0 / 800% 100%;
      animation:
        step 0.8s steps(8, jump-none) infinite,
        stroll 14s -4s linear infinite;
    }
    @keyframes step {
      to {
        background-position-x: 100%;
      }
    }
    @keyframes stroll {
      from {
        left: -14rem;
      }
      to {
        left: 100%;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .walker {
        left: 58%;
        animation: none;
      }
    }
  `,
})
export class DeadEnd {
  protected readonly mode = inject(ModeService);
}
