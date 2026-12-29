import { Component, computed, input } from '@angular/core';
import { Project } from '../project';
import { ProjectPoster } from '../project-poster';
import { wideScreen } from '../project-queries';

/**
 * A project's cover, cut in two to show its site as `--cut` goes from 0 to 1.
 * Whoever places it drives that. Without screens of the site the cover stays whole.
 */
@Component({
  selector: 'app-project-cut',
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
      <div class="half"><app-project-poster [project]="project()" [lazy]="lazy()" /></div>
      <div class="half lower"><app-project-poster [project]="project()" [lazy]="lazy()" /></div>
    } @else {
      <app-project-poster [project]="project()" [lazy]="lazy()" />
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      height: 100%;
      overflow: hidden;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 50% 0;
    }
    /* Each half has an edge of ink, which is not there until the blade goes through.
       Closed, they overlap by a pixel, so that no seam gives the cut away. */
    .half {
      --edge: calc(1px + min(1, var(--cut) * 20) * 6px);
      position: absolute;
      inset: 0;
      background: rgb(16 17 19 / min(1, var(--cut) * 20));
      clip-path: polygon(0 0, 100% 0, 100% calc(34% + var(--edge)), 0 calc(66% + var(--edge)));
      transform: translate(calc(var(--cut) * -5%), calc(var(--cut) * -108%))
        rotate(calc(var(--cut) * -9deg));
    }
    .half app-project-poster {
      clip-path: polygon(0 0, 100% 0, 100% calc(34% + 1px), 0 calc(66% + 1px));
    }
    .lower {
      clip-path: polygon(
        100% 100%,
        0 100%,
        0 calc(66% - var(--edge)),
        100% calc(34% - var(--edge))
      );
      transform: translate(calc(var(--cut) * 5%), calc(var(--cut) * 108%))
        rotate(calc(var(--cut) * -9deg));
    }
    .lower app-project-poster {
      clip-path: polygon(100% 100%, 0 100%, 0 calc(66% - 1px), 100% calc(34% - 1px));
    }
  `,
})
export class ProjectCut {
  readonly project = input.required<Project>();
  readonly lazy = input(false);

  protected readonly site = computed(() => wideScreen(this.project()));
}
