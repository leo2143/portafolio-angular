import { Component, computed, input } from '@angular/core';

/** A paragraph whose words light up one after another as it is scrolled into reading. */
@Component({
  selector: 'app-lit-text',
  template: `@for (word of words(); track $index) {
    <span [style.--i]="$index">{{ word }}</span>{{ $last ? '' : ' ' }}
  }`,
  host: { '[style.--words]': 'words().length' },
  styles: `
    :host {
      display: block;
    }
    @supports (animation-timeline: view()) {
      @media (prefers-reduced-motion: no-preference) {
        :host {
          view-timeline: --text;
        }
        span {
          animation: light linear both;
          animation-timeline: --text;
          animation-range: cover calc(16% + 30% * var(--i) / var(--words)) cover
            calc(22% + 30% * var(--i) / var(--words));
        }
      }
    }
    @keyframes light {
      from {
        opacity: 0.2;
      }
    }
  `,
})
export class LitText {
  readonly text = input.required<string>();
  protected readonly words = computed(() => this.text().split(' '));
}
