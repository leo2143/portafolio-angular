import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TechnologyArea } from '../profile/profile';
import { Project } from '../projects/project';

/**
 * Informal mode: the technologies to be known for, one manga frame per area.
 * Those that some project uses lead to the list of those projects.
 */
@Component({
  selector: 'app-strengths',
  imports: [RouterLink],
  template: `
    <p>Toca las subrayadas para ver los proyectos donde las usé.</p>
    <dl>
      @for (strength of strengths(); track strength.area) {
        <div class="panel">
          <dt>{{ strength.area }}</dt>
          <dd>
            <ul>
              @for (technology of strength.technologies; track technology) {
                <li>
                  @if (used().has(technology)) {
                    <a routerLink="/proyectos" [queryParams]="{ tecnologia: technology }">{{
                      technology
                    }}</a>
                  } @else {
                    {{ technology }}
                  }
                </li>
              }
            </ul>
          </dd>
        </div>
      }
    </dl>
  `,
  styles: `
    dl {
      display: grid;
      gap: 0.8rem;
      margin: clamp(1.5rem, 3vw, 2.5rem) 0 0;
    }
    p {
      margin: 1rem 0 0;
      font-size: clamp(1.1rem, 1.5vw, 1.35rem);
    }
    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0 1.4rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li,
    a {
      display: inline-block;
      padding-block: 0.3rem;
    }
    li:has(a) {
      padding: 0;
    }
    a {
      font-weight: 650;
      text-decoration-thickness: 2px;
    }
    a:hover {
      text-decoration-thickness: 4px;
    }
    .panel {
      display: grid;
      align-content: center;
      gap: 0.6rem;
      align-items: baseline;
      padding: clamp(1.75rem, 3.5vw, 3.25rem) clamp(1.4rem, 4vw, 4rem);
    }
    .panel::after {
      content: '';
      position: absolute;
      z-index: -1;
      inset: 5px;
      background: var(--fill);
      clip-path: var(--shape);
    }
    .panel:nth-child(4n + 1) {
      --fill: var(--horn);
    }
    .panel:nth-child(4n + 2) {
      --fill: var(--gold);
    }
    .panel:nth-child(4n + 3) {
      --fill: var(--cream);
    }
    .panel:nth-child(4n) {
      --fill: #a5c28d;
    }
    dt {
      font-family: var(--display);
      font-size: clamp(1.4rem, 2.8vw, 2.6rem);
      font-weight: 850;
      font-stretch: 110%;
      line-height: 1.1;
    }
    dd {
      margin: 0;
      font-size: clamp(1.1rem, 1.6vw, 1.4rem);
      font-weight: 500;
      line-height: 1.35;
    }

    @media (min-width: 900px) {
      dl {
        --lean: clamp(2.5rem, 4.5vw, 4.5rem);
        grid-template-columns: 1fr 1fr;
      }
      .panel:nth-child(odd) {
        --r: var(--lean);
        padding-right: calc(var(--lean) + 1rem);
      }
      .panel:nth-child(even) {
        --l: var(--lean);
        margin-left: calc(-1 * var(--lean));
        padding-left: calc(var(--lean) + 2.5rem);
      }
    }
  `,
})
export class Strengths {
  readonly strengths = input.required<TechnologyArea[]>();
  readonly projects = input.required<Project[]>();

  protected readonly used = computed(
    () => new Set(this.projects().flatMap((project) => project.stack)),
  );
}
