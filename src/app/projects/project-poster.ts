import { Component, input } from '@angular/core';
import { Project } from './project';

/** Cover of a project, or its title set as a poster when it has none. */
@Component({
  selector: 'app-project-poster',
  template: `
    @if (project().cover; as cover) {
      <img
        [src]="cover.src"
        [class.whole]="cover.background"
        [style.background]="cover.background"
        alt=""
        draggable="false"
        [attr.loading]="lazy() ? 'lazy' : null"
        [width]="cover.width"
        [height]="cover.height"
      />
    } @else {
      <span aria-hidden="true">{{ project().title }}</span>
    }
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      overflow: hidden;
      container-type: inline-size;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    /* Kept towards the top, clear of the captions that sit on the lower edge. */
    .whole {
      object-fit: contain;
      object-position: 50% 15%;
    }
    /* The project's colours swapped, so the poster stands out on its own floor. */
    span {
      display: flex;
      align-items: var(--poster-align, end);
      height: 100%;
      padding: calc(5cqw + var(--t, 0px)) 5cqw 5cqw calc(5cqw + var(--l, 0px));
      background: var(--case-ink);
      color: var(--case);
      font-family: var(--display);
      font-size: 17cqw;
      font-weight: 900;
      font-stretch: 70%;
      line-height: 0.88;
      letter-spacing: -0.02em;
    }
  `,
})
export class ProjectPoster {
  readonly project = input.required<Project>();
  readonly lazy = input(false);
}
