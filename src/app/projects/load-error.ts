import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-load-error',
  template: `
    <p class="lead">No se pudieron cargar los proyectos. Revisa tu conexión y prueba otra vez.</p>
    <button class="button" type="button" (click)="reload()">Volver a cargar</button>
  `,
})
export class LoadError {
  private readonly document = inject(DOCUMENT);

  protected reload(): void {
    this.document.location.reload();
  }
}
