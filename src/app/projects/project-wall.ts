import { Component, DOCUMENT, ElementRef, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from './project';
import { ProjectPoster } from './project-poster';
import { ProjectScreen } from './project-screen';
import { projectInk } from './readable-ink';

/** Share of the scroll at which the first screen faces the visitor, and the last one. Same as the CSS. */
const FACING = 0.2;
const LAST = 0.94;

/**
 * Opening of the professional home: a wall of project screens seen from one end.
 * Scrolling turns it to face the visitor and then walks along it, a screen at a time.
 * What is projected into it stands in front of the wall until the walk begins.
 */
@Component({
  selector: 'app-project-wall',
  imports: [RouterLink, ProjectPoster, ProjectScreen],
  templateUrl: './project-wall.html',
  styleUrl: './project-wall.css',
})
export class ProjectWall {
  /** At least one. */
  readonly projects = input.required<Project[]>();
  /** How many there are in the full list. */
  readonly total = input.required<number>();

  private readonly window = inject(DOCUMENT).defaultView;
  private readonly scene = viewChild.required<ElementRef<HTMLElement>>('scene');
  protected readonly ink = projectInk;

  /** The room turns a little with the mouse. */
  protected look(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    const room = event.currentTarget as HTMLElement;
    room.style.setProperty('--x', (event.clientX / room.offsetWidth - 0.5).toFixed(3));
    room.style.setProperty('--y', (event.clientY / room.offsetHeight - 0.5).toFixed(3));
  }

  /** The keyboard walks the wall too: a focused screen comes to the front. */
  protected bring(event: FocusEvent, stop: number): void {
    const progress = FACING + (stop * (LAST - FACING)) / this.projects().length;
    this.walk(event, progress);
  }

  protected walk(event: FocusEvent, progress: number): void {
    const { window } = this;
    if (!window || !(event.target as HTMLElement).matches(':focus-visible')) return;
    const { top, height } = this.scene().nativeElement.getBoundingClientRect();
    // On a phone, or without motion, the wall is a plain strip that scrolls by itself.
    const walkable = height - window.innerHeight;
    if (walkable < window.innerHeight) {
      (event.currentTarget as HTMLElement).scrollIntoView({ block: 'nearest', inline: 'center' });
      return;
    }
    window.scrollTo({ top: window.scrollY + top + walkable * progress, behavior: 'instant' });
  }
}
