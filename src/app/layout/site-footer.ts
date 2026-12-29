import { Component, inject } from '@angular/core';
import { ModeService } from '../mode/mode.service';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="wrap">
      <p>Diseñado y programado por Leonardo Orellana con Angular.</p>
      <p>
        @if (mode.casual()) {
          Para hablar de trabajo también existe el modo profesional, arriba.
        } @else {
          Arriba hay un modo informal, con lo que hago fuera del código.
        }
      </p>
    </footer>
  `,
  styles: `
    footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.5rem 2rem;
      padding-block: 2rem 2.5rem;
      font-size: 0.95rem;
      color: var(--muted);
    }
    p {
      margin: 0;
    }
    :host-context(:root:not([data-mode='casual'])) footer {
      padding-block: 1.5rem 3rem;
      font-size: 0.9rem;
    }
  `,
})
export class SiteFooter {
  protected readonly mode = inject(ModeService);
}
