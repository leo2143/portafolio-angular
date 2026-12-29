import { ViewportScroller } from '@angular/common';
import { afterRenderEffect, Component, computed, DOCUMENT, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { ModeSwitch } from '../mode/mode-switch';
import { ModeService } from '../mode/mode.service';

/** Sections of the home page to jump to, in page order. Each mode has one of its own. */
const SECTIONS = {
  professional: [
    { id: 'sobre-mi', label: 'Sobre mí' },
    { id: 'formacion', label: 'Recorrido' },
    { id: 'contacto', label: 'Contacto' },
  ],
  casual: [
    { id: 'sobre-mi', label: 'Sobre mí' },
    { id: 'hobbies', label: 'Hobbies' },
    { id: 'contacto', label: 'Contacto' },
  ],
};

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, ModeSwitch],
  templateUrl: './site-header.html',
  styleUrls: ['./site-header.css', './site-header.formal.css'],
  host: { '(window:scroll)': 'look()', '[class.moved]': 'moved()' },
})
export class SiteHeader {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  protected readonly mode = inject(ModeService);
  protected readonly sections = computed(() => SECTIONS[this.mode.mode()]);
  /** The page has left its top, so the bar now lies over the content. */
  protected readonly moved = signal(false);
  /** The section being read, when it is one of those in the bar. */
  protected readonly reading = signal<string | null>(null);

  private readonly navigated = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );
  /** The professional home opens with the name in large letters: the bar waits for it to leave. */
  protected readonly nameless = computed(() => {
    const path = (this.navigated()?.urlAfterRedirects ?? this.router.url).split(/[?#]/)[0];
    return path === '/' && !this.moved();
  });

  constructor() {
    // The router scrolls by itself and does not know about scroll-padding-top.
    inject(ViewportScroller).setOffset(() => {
      const bar = getComputedStyle(this.document.documentElement).getPropertyValue('--bar');
      return [0, parseFloat(bar) || 0];
    });

    // Another page or mode brings other sections without any scrolling.
    afterRenderEffect(() => {
      this.navigated();
      this.mode.mode();
      this.look();
    });
  }

  protected look(): void {
    const { documentElement: root, defaultView: window } = this.document;
    if (!window) return;
    this.moved.set(window.scrollY > 120);

    const line = window.innerHeight * 0.4;
    const present = this.sections().filter(({ id }) => this.document.getElementById(id));
    const crossed = present.find(({ id }) => {
      const { top, bottom } = this.document.getElementById(id)!.getBoundingClientRect();
      return top <= line && bottom > line;
    });
    // The last section can be too short to ever reach the line.
    const atEnd =
      window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    this.reading.set((atEnd ? present.at(-1) : crossed)?.id ?? null);
  }
}
