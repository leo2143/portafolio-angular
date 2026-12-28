import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="wrap page">
      <h1>Aquí no hay ninguna página</h1>
      <p class="lead">La dirección puede estar mal escrita o la página ya no existe.</p>
      <p><a class="button" routerLink="/proyectos">Ver los proyectos</a></p>
    </section>
  `,
})
export class NotFoundPage {}
