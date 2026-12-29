import { Component, inject } from '@angular/core';
import { ModeService } from '../mode/mode.service';

/** Professional mode, when there is nothing to show: a screen of the room that is switched off. */
@Component({
  selector: 'app-dark-screen',
  template: `@if (!mode.casual()) {
    <div aria-hidden="true"></div>
  }`,
  styles: `
    div {
      position: relative;
      width: min(100%, 34rem);
      aspect-ratio: 1.6;
      margin: 0 0 3rem;
      border: 1px solid var(--line);
      border-radius: 1.25rem;
      background: linear-gradient(115deg, #2b0c1f 0 38%, #381228 38% 52%, #240a1a 52%);
      box-shadow: 0 3rem 5rem -2rem #000;
      transform: perspective(1300px) rotateY(38deg);
      transform-origin: 0 50%;
      animation: settle 1.2s var(--spin);
    }
    /* Standby. */
    div::after {
      content: '';
      position: absolute;
      right: 1.4rem;
      bottom: 1.3rem;
      width: 9px;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--tint);
      box-shadow: 0 0 18px 4px rgb(227 181 106 / 0.6);
    }
    @media (min-width: 1000px) {
      div {
        float: right;
        width: 40vw;
        max-width: 40rem;
        margin: 0 0 2rem 3rem;
        transform: perspective(1300px) rotateY(-38deg);
        transform-origin: 100% 50%;
      }
    }
    @keyframes settle {
      from {
        transform: perspective(1300px) rotateY(0deg);
        filter: brightness(2.6);
      }
    }
  `,
})
export class DarkScreen {
  protected readonly mode = inject(ModeService);
}
