import { Component, computed, input } from '@angular/core';
import { Project } from './project';
import { ProjectPoster } from './project-poster';
import { wideScreen } from './project-queries';
import { projectInk } from './readable-ink';

/**
 * A project as a lit screen, in professional mode. Its cover lifts to show the
 * site under it as `--lit` goes from 0 to 1; whoever places the screen drives that.
 */
@Component({
  selector: 'app-project-screen',
  imports: [ProjectPoster],
  template: `
    @if (site(); as site) {
      <img
        [src]="site.src"
        alt=""
        draggable="false"
        [attr.loading]="lazy() ? 'lazy' : null"
        [width]="site.width"
        [height]="site.height"
      />
    }
    <app-project-poster [class.lifts]="site()" [project]="project()" [lazy]="lazy()" />
  `,
  host: {
    '[style.--case]': 'project().color',
    '[style.--case-ink]': 'ink()',
    '[style.view-transition-name]': "'cover-' + project().slug",
  },
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      aspect-ratio: 1.6;
      border-radius: clamp(0.6rem, 1.3vw, 1.25rem);
      background: var(--case);
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 50% 0;
    }
    app-project-poster {
      position: absolute;
      inset: 0;
    }
    .lifts {
      clip-path: inset(0 0 calc(var(--lit) * 100%));
    }
  `,
})
export class ProjectScreen {
  readonly project = input.required<Project>();
  readonly lazy = input(false);

  protected readonly site = computed(() => wideScreen(this.project()));
  protected readonly ink = computed(() => projectInk(this.project()));
}
