import { Component, input } from '@angular/core';
import { ProjectLink } from './project';

/** Tells where a project link goes: a live site, GitHub, Figma or API docs. */
@Component({
  selector: 'app-link-icon',
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      @switch (type()) {
        @case ('code') {
          <path
            d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.09 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .5Z"
          />
        }
        @case ('design') {
          <path
            d="M8 1h4v7H8a3.5 3.5 0 0 1 0-7Zm4 0h4a3.5 3.5 0 0 1 0 7h-4ZM8 8.5h4v7H8a3.5 3.5 0 0 1 0-7Zm8 0a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM8 16h4v3.5A3.5 3.5 0 1 1 8 16Z"
          />
        }
        @case ('docs') {
          <path class="line" d="M8 5 2 12l6 7M16 5l6 7-6 7M14 3l-4 18" />
        }
        @default {
          <path
            class="line"
            d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2c3 3 4.2 6.400 4.200 10S15 19 12 22c-3-3-4.200-6.400-4.200-10S9 5 12 2Z"
          />
        }
      }
    </svg>
  `,
  styles: `
    svg {
      display: block;
      width: 1.35em;
      height: 1.35em;
      fill: currentColor;
    }
    .line {
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class LinkIcon {
  readonly type = input.required<ProjectLink['type']>();
}
