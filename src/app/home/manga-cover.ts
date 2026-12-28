import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Soulsito } from './soulsito';

/** Opening of the informal mode: three frames slammed onto the page, one after another. */
@Component({
  selector: 'app-manga-cover',
  imports: [RouterLink, Soulsito],
  template: `
    <section class="wrap">
      <div class="panel hello">
        <div class="art"></div>
        <h1>Hola,<br />soy Leo</h1>
      </div>
      <div class="panel reaper">
        <div class="art"></div>
        <app-soulsito />
      </div>
      <div class="panel note">
        <div class="art"></div>
        <p>
          Es el mismo portafolio, contado sin corbata. Más abajo está lo que hago cuando no
          programo.
        </p>
        <a class="button" routerLink="/proyectos">Ver los {{ total() }} proyectos</a>
      </div>
    </section>
  `,
  styles: `
    section {
      /* How far the long diagonal leans over the full height of the page. */
      --lean: 11vw;
      display: grid;
      grid-template-rows: 1.3fr 1fr;
      gap: 1.1rem;
      height: clamp(560px, calc(100vh - 130px), 820px);
      padding-block: 0.25rem;
    }
    .panel {
      grid-column: 1;
      animation: slam 0.42s var(--delay, 0s) var(--slam) backwards;
    }
    @keyframes slam {
      from {
        transform: translate(var(--from));
      }
    }
    .hello {
      --from: -1000px, 0;
      --fill: var(--wine);
      --r: calc(var(--lean) * 0.55);
      grid-row: 1;
      width: 61.5%;
      display: grid;
      align-items: end;
      padding: 1.5rem clamp(1.5rem, 3vw, 3rem) clamp(1.5rem, 3vw, 2.5rem);
    }
    /* Halftone: the dots of a printed page. */
    .hello .art {
      background-image: radial-gradient(#74284f 28%, transparent 30%);
      background-size: 14px 14px;
    }
    h1 {
      color: var(--cream);
      font-size: min(10.6vw, 9.4rem);
      font-style: italic;
      font-stretch: 95%;
      line-height: 0.88;
      animation:
        ink 0.1s 0.35s linear backwards,
        land 0.35s 0.35s var(--slam) backwards;
    }
    @keyframes ink {
      from {
        opacity: 0;
      }
    }
    @keyframes land {
      from {
        transform: scale(2.2);
      }
    }
    .reaper {
      --from: 900px, 0;
      --delay: 0.16s;
      --l: var(--lean);
      grid-row: 1 / 3;
      justify-self: end;
      width: 48.4%;
    }
    /* Speed lines, all pointing at whoever is walking in. */
    .reaper .art {
      background-image: repeating-conic-gradient(
        from 2deg at 58% 58%,
        var(--horn) 0 3.2deg,
        #b7c1ee 3.2deg 5deg,
        var(--horn) 5deg 9deg,
        #7480bd 9deg 9.7deg
      );
    }
    .note {
      --from: 0, 500px;
      --delay: 0.32s;
      --fill: var(--gold);
      --r: calc(var(--lean) * 0.42);
      display: grid;
      align-content: center;
      justify-items: start;
      gap: 1.25rem;
      grid-row: 2;
      width: 54.4%;
      padding: 1.5rem calc(var(--lean) * 0.6) 1.5rem clamp(1.5rem, 3vw, 3rem);
    }
    p {
      max-width: 30ch;
      margin: 0;
      font-size: clamp(1.15rem, 1.9vw, 1.7rem);
      font-weight: 600;
      line-height: 1.3;
      animation: ink 0.2s 0.8s ease-out backwards;
    }
    @media (max-width: 800px) {
      section {
        --lean: 2.4rem;
        display: block;
        height: auto;
      }
      .panel {
        justify-self: stretch;
        width: auto;
      }
      .hello {
        --r: 0px;
        --b: var(--lean);
        padding: 2rem 1.4rem 4rem;
      }
      h1 {
        font-size: 19vw;
      }
      .reaper {
        --l: 0px;
        --t: var(--lean);
        --b: var(--lean);
        height: 118vw;
        margin-top: calc(0.7rem - var(--lean));
      }
      .note {
        --r: 0px;
        --t: var(--lean);
        margin-top: calc(0.7rem - var(--lean));
        padding: 4rem 1.4rem 2rem;
      }
    }
  `,
})
export class MangaCover {
  /** Projects in the whole portfolio. */
  readonly total = input.required<number>();
}
