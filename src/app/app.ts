import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooter } from './layout/site-footer';
import { SiteHeader } from './layout/site-header';
import { ScytheCut } from './reaper/scythe-cut';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, ScytheCut],
  template: `
    <a class="skip-link" href="#content">Saltar al contenido</a>
    <app-site-header />
    <main id="content" tabindex="-1"><router-outlet /></main>
    <app-site-footer />
    <app-scythe-cut />
  `,
})
export class App {}
