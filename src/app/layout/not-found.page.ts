import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DeadEnd } from './dead-end';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, DeadEnd],
  template: `
    <section class="wrap page">
      <app-dead-end>
        <h1>Aquí no hay ninguna página</h1>
        <p class="lead">La dirección puede estar mal escrita o la página ya no existe.</p>
        <p><a class="button" routerLink="/proyectos">Ver los proyectos</a></p>
      </app-dead-end>
    </section>
  `,
})
export class NotFoundPage {}
