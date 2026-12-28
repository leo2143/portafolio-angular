import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Project } from './project';
import { ProjectPoster } from './project-poster';
import { projectInk } from './readable-ink';

/** With fewer cards the wheel would show gaps, so the projects go round again. */
const MIN_CARDS = 6;
/** Pixels a press may move and still count as a click. */
const CLICK_SLACK = 6;
/** How far a throw carries on, in milliseconds of its own speed. */
const THROW = 180;

/** A wheel of project screens: drag it, use the arrow keys or the buttons. */
@Component({
  selector: 'app-project-wheel',
  imports: [RouterLink, ProjectPoster],
  templateUrl: './project-wheel.html',
  styleUrl: './project-wheel.css',
  host: {
    role: 'group',
    'aria-roledescription': 'carrusel',
    'aria-label': 'Proyectos destacados',
    '[style.--case]': 'current().color',
    '[style.--case-ink]': 'ink(current())',
    '[style.--count]': 'cards().length',
    '[style.--turn]': 'turn()',
    '[class.dragging]': 'dragging()',
    '(keydown.arrowLeft)': 'move(-1)',
    '(keydown.arrowRight)': 'move(1)',
  },
})
export class ProjectWheel {
  /** At least one. */
  readonly projects = input.required<Project[]>();

  private readonly router = inject(Router);
  private readonly drum = viewChild.required<ElementRef<HTMLElement>>('drum');

  /** Cards turned so far. It keeps growing past the last card so the wheel never rewinds. */
  private readonly position = signal(0);
  protected readonly dragging = signal(false);
  private press?: { x: number; from: number; lastX: number; lastTime: number; speed: number };

  protected readonly ink = projectInk;
  protected readonly cards = computed(() => {
    const projects = this.projects();
    const rounds = Math.ceil(MIN_CARDS / projects.length);
    return Array.from({ length: rounds }, () => projects).flat();
  });
  protected readonly front = computed(() => {
    const count = this.cards().length;
    return ((Math.round(this.position()) % count) + count) % count;
  });
  protected readonly current = computed(() => this.cards()[this.front()]);
  protected readonly turn = computed(() => `${(-360 * this.position()) / this.cards().length}deg`);

  protected move(cards: number): void {
    this.position.update((position) => Math.round(position) + cards);
  }

  /** The front card opens its project; any other comes to the front by the short way. */
  protected choose(card: number): void {
    const count = this.cards().length;
    const ahead = (card - this.front() + count) % count;
    if (ahead) this.move(ahead > count / 2 ? ahead - count : ahead);
    else this.router.navigate(['/proyectos', this.current().slug]);
  }

  protected grab(event: PointerEvent): void {
    if (event.button !== 0) return;
    const { clientX: x, timeStamp } = event;
    this.press = { x, from: this.position(), lastX: x, lastTime: timeStamp, speed: 0 };
  }

  protected drag(event: PointerEvent): void {
    const press = this.press;
    if (!press) return;
    const distance = event.clientX - press.x;
    if (!this.dragging()) {
      if (Math.abs(distance) < CLICK_SLACK) return;
      this.dragging.set(true);
      // From here on the press belongs to the stage, so no card gets a click.
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }
    const width = this.drum().nativeElement.offsetWidth;
    const elapsed = Math.max(1, event.timeStamp - press.lastTime);
    press.speed = (event.clientX - press.lastX) / elapsed / width;
    press.lastX = event.clientX;
    press.lastTime = event.timeStamp;
    this.position.set(press.from - distance / width);
  }

  protected drop(event: PointerEvent): void {
    const press = this.press;
    this.press = undefined;
    if (!press || !this.dragging()) return;
    this.dragging.set(false);
    // A pointer that stopped before letting go has no throw left.
    const speed = event.timeStamp - press.lastTime > 80 ? 0 : press.speed;
    this.position.update((position) => Math.round(position - speed * THROW));
  }
}
