import { Component, inject, input } from '@angular/core';
import { ModeService } from '../mode/mode.service';
import { TechnologyArea } from '../profile/profile';

/** The technologies to be known for: plain rows, or manga frames in informal mode. */
@Component({
  selector: 'app-strengths',
  template: `
    <dl>
      @for (strength of strengths(); track strength.area) {
        <div [class.panel]="mode.casual()">
          <dt>{{ strength.area }}</dt>
          <dd>{{ strength.technologies.join(', ') }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    /* One calm row per area, all in the same size. */
    dl {
      margin: clamp(2.5rem, 5vw, 4rem) 0 2.5rem;
    }
    dl div {
      display: grid;
      gap: 0.3rem 3rem;
      align-items: baseline;
      padding-block: clamp(1.1rem, 2vw, 1.7rem);
      border-top: 1px solid color-mix(in srgb, var(--fg) 28%, transparent);
    }
    dl dt {
      font-family: var(--display);
      font-size: clamp(1.3rem, 2.2vw, 2rem);
      font-weight: 850;
      line-height: 1.1;
    }
    dl dd {
      margin: 0;
      font-size: clamp(1.1rem, 1.6vw, 1.4rem);
      line-height: 1.35;
    }

    /* Informal: the same four areas, one frame each. */
    :host-context([data-mode='casual']) dl {
      display: grid;
      gap: 0.8rem;

      & div {
        align-content: center;
        gap: 0.6rem;
        padding: clamp(1.75rem, 3.5vw, 3.25rem) clamp(1.4rem, 4vw, 4rem);
        border: 0;
      }
      & .panel::after {
        content: '';
        position: absolute;
        z-index: -1;
        inset: 5px;
        background: var(--fill);
        clip-path: var(--shape);
      }
      & div:nth-child(4n + 1) {
        --fill: var(--horn);
      }
      & div:nth-child(4n + 2) {
        --fill: var(--gold);
      }
      & div:nth-child(4n + 3) {
        --fill: var(--cream);
      }
      & div:nth-child(4n) {
        --fill: #a5c28d;
      }
      & dt {
        font-size: clamp(1.4rem, 2.8vw, 2.6rem);
        font-stretch: 110%;
      }
      & dd {
        font-weight: 500;
      }
    }

    @media (min-width: 900px) {
      dl div {
        grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr);
      }
      :host-context([data-mode='casual']) dl {
        --lean: clamp(2.5rem, 4.5vw, 4.5rem);
        grid-template-columns: 1fr 1fr;

        & div {
          grid-template-columns: none;
        }
        & div:nth-child(odd) {
          --r: var(--lean);
          padding-right: calc(var(--lean) + 1rem);
        }
        & div:nth-child(even) {
          --l: var(--lean);
          margin-left: calc(-1 * var(--lean));
          padding-left: calc(var(--lean) + 2.5rem);
        }
      }
    }
  `,
})
export class Strengths {
  readonly strengths = input.required<TechnologyArea[]>();
  protected readonly mode = inject(ModeService);
}
