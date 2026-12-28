import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from './project';
import { ProjectPoster } from './project-poster';
import { panelRows } from './project-queries';
import { projectInk } from './readable-ink';

/** Projects as the frames of a manga page. */
@Component({
  selector: 'app-project-panels',
  imports: [RouterLink, ProjectPoster],
  template: `
    <ul>
      @for (row of rows(); track $index) {
        @for (project of row; track project.slug) {
          <li
            class="panel"
            [class.after]="!$first"
            [class.before]="!$last"
            [style.--span]="6 / row.length"
            [style.--case]="project.color"
            [style.--case-ink]="ink(project)"
          >
            <div class="art"><app-project-poster [project]="project" [lazy]="true" /></div>
            <div class="note">
              <h3>
                <a [routerLink]="['/proyectos', project.slug]">{{ project.title }}</a>
              </h3>
              <p>{{ project.casualSummary || project.summary }}</p>
            </div>
          </li>
        }
      }
    </ul>
  `,
  styles: `
    ul {
      --lean: clamp(2.5rem, 5vw, 5rem);
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 0.9rem 0.8rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      --poster-align: start;
      --fill: var(--ink);
      grid-column: span var(--span);
      display: flex;
      align-items: end;
      min-height: clamp(330px, 31vw, 470px);
    }
    .before {
      --r: var(--lean);
    }
    .after {
      --l: var(--lean);
      margin-left: calc(-1 * var(--lean));
    }
    app-project-poster {
      transition: transform 0.5s var(--spin);
    }
    li:hover app-project-poster {
      transform: scale(1.06);
    }
    .note {
      width: min(100% - var(--r), 25rem);
      padding: 0.8rem 1rem 0.9rem;
      border: 5px solid var(--ink);
      background: var(--cream);
    }
    h3 {
      font-stretch: 80%;
      font-size: 1.4rem;
      transition: font-stretch 0.4s var(--spin);
    }
    li:hover h3 {
      font-stretch: 100%;
    }
    a {
      text-decoration: none;
    }
    /* The whole frame opens the project. */
    a::after {
      content: '';
      position: absolute;
      inset: 0;
      clip-path: var(--shape);
    }
    p {
      margin: 0.35rem 0 0;
      font-size: 1rem;
      line-height: 1.35;
    }
    @media (max-width: 900px) {
      ul {
        --lean: 1.8rem;
        display: block;
      }
      li {
        min-height: 86vw;
      }
      .before,
      .after,
      li {
        --l: 0px;
        --r: 0px;
        --t: var(--lean);
        --b: var(--lean);
        margin-left: 0;
      }
      li + li {
        margin-top: calc(0.7rem - var(--lean));
      }
      .note {
        width: calc(100% - 1.5rem);
        margin-bottom: calc(var(--lean) + 0.6rem);
      }
    }
  `,
})
export class ProjectPanels {
  readonly projects = input.required<Project[]>();

  protected readonly rows = computed(() => panelRows(this.projects()));
  protected readonly ink = projectInk;
}
