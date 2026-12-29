import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../project';
import { ProjectScreen } from '../project-screen';

/** End of a professional project page: the next screen on the wall, waiting to be opened. */
@Component({
  selector: 'app-project-next',
  imports: [RouterLink, ProjectScreen],
  template: `
    <nav class="wrap" aria-label="Otros proyectos">
      <a class="next" [routerLink]="['/proyectos', next().slug]">
        <span>
          Siguiente proyecto
          <strong>{{ next().title }}</strong>
        </span>
        <app-project-screen [project]="next()" [lazy]="true" />
      </a>
      <p>
        <a [routerLink]="['/proyectos', previous().slug]">Volver a {{ previous().title }}</a>
        <a routerLink="/proyectos">Ver todos los proyectos</a>
      </p>
    </nav>
  `,
  styles: `
    :host {
      display: block;
      overflow: clip;
      background: radial-gradient(60rem 40rem at 78% 60%, var(--wine), transparent);
    }
    nav {
      padding-block: clamp(4rem, 9vw, 8rem) clamp(3rem, 5vw, 4rem);
    }
    .next {
      display: grid;
      gap: 2rem 4rem;
      align-items: center;
      border-radius: 1rem;
      color: var(--muted);
      font-size: clamp(1.05rem, 1.4vw, 1.3rem);
      text-decoration: none;
    }
    strong {
      display: block;
      margin-top: 0.6rem;
      color: var(--heading);
      font-family: var(--display);
      font-size: clamp(2.5rem, 6.2vw, 6rem);
      font-weight: 300;
      line-height: 1.02;
      letter-spacing: -0.045em;
      text-wrap: balance;
    }
    /* It faces the visitor who points at it. */
    app-project-screen {
      transform: perspective(1400px) rotateY(-34deg);
      transform-origin: 100% 50%;
      transition:
        transform 0.8s var(--spin),
        --lit 0.8s 0.1s var(--spin);
    }
    .next:is(:hover, :focus-visible) app-project-screen {
      --lit: 1;
      transform: perspective(1400px) rotateY(0deg);
    }
    p {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 2.5rem;
      margin: clamp(2.5rem, 5vw, 4rem) 0 0;
      padding-top: 1.5rem;
      border-top: 1px solid var(--line);
    }
    p a {
      padding-block: 0.4rem;
    }
    @media (min-width: 900px) {
      .next {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
      }
    }
  `,
})
export class ProjectNext {
  readonly next = input.required<Project>();
  readonly previous = input.required<Project>();
}
