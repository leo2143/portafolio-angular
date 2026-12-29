import { Component, computed, DestroyRef, DOCUMENT, inject, signal } from '@angular/core';

/** How a throw ends: through the hoop, off its rim or short of it. */
export type Landing = 'in' | 'rim' | 'air';

export interface Ball {
  x: number;
  y: number;
  /** 1 in the hand, smaller next to the hoop. */
  size: number;
}

/** Seconds from the hand to the hoop, from there to the floor, and back to the hand. */
export const RISE = 0.95;
const FALL = 0.6;
const RETURN = 0.35;
export const THROW = RISE + FALL + RETURN;

const HAND = 330;
const RIM = 150;
/** How far the hoop goes to each side once it moves. */
const REACH = 120;
/** Without a throw for this long, the hoop waits. */
const PATIENCE = 12;

/** `offset` is how far the hoop is from the line of the ball when it comes down. */
export function land(offset: number): Landing {
  const far = Math.abs(offset);
  return far <= 22 ? 'in' : far <= 72 ? 'rim' : 'air';
}

/** Where the ball is. `side` is where the rim sends it: -1 or 1. The landing only counts from the hoop on. */
export function ballAt(seconds: number, landing: Landing, side = 1): Ball {
  if (seconds <= RISE) {
    const t = Math.max(0, seconds) / RISE;
    // From the hand, over the rim and down onto it.
    return { x: 0, y: HAND - 916 * t + 736 * t * t, size: 1 - 0.38 * t };
  }
  const away = landing === 'rim' ? 150 * side : 0;
  if (seconds <= RISE + FALL) {
    const t = (seconds - RISE) / FALL;
    const hop = landing === 'rim' ? 200 * t * (1 - t) : 0;
    return { x: away * t, y: RIM + (HAND - RIM) * t * t - hop, size: 0.62 + 0.38 * t };
  }
  const t = Math.min(1, (seconds - RISE - FALL) / RETURN);
  return { x: away * (1 - t), y: HAND - 150 * t * (1 - t), size: 1 };
}

/** A hoop to throw at. It holds still for the first basket, and moves faster with each one in a row. */
@Component({
  selector: 'app-hoop',
  template: `
    <button type="button" aria-label="Tirar al aro" (click)="shoot()">
      <svg viewBox="0 0 480 384" aria-hidden="true">
        <g stroke="#101113" stroke-width="7" stroke-linejoin="round">
          <path class="floor" d="M-20 352h520" />
          <g [attr.transform]="'translate(' + hoop() + ' 0)'">
            <rect x="150" y="14" width="180" height="122" fill="#f6efd9" />
            <rect x="207" y="62" width="66" height="50" fill="none" stroke="#d8432f" />
            <path d="M228 136h24v12h-24Z" fill="#101113" />
          </g>
          @if (through()) {
            <g class="ball" [attr.transform]="place()"><use href="#hoop-ball" /></g>
          }
          <g [attr.transform]="'translate(' + hoop() + ' 0)'">
            <path
              class="net"
              [class.swish]="through()"
              d="M196 152l16 52h56l16-52M218 152l6 52M240 152v52M262 152l-6 52M202 172h76M208 190h64"
              fill="none"
              stroke-width="4"
            />
            <path d="M190 150h100" stroke-width="18" stroke-linecap="round" />
            <path d="M190 150h100" stroke="#d8432f" stroke-width="7" stroke-linecap="round" />
          </g>
          @if (!through()) {
            <g class="ball" [attr.transform]="place()"><use href="#hoop-ball" /></g>
          }
        </g>
        <defs>
          <g id="hoop-ball">
            <circle r="40" fill="#e8843a" />
            <path
              d="M-40 0h80M0-40v80M-28-28c19 16 19 40 0 56M28-28c-19 16-19 40 0 56"
              fill="none"
              stroke-width="5"
            />
          </g>
        </defs>
      </svg>
    </button>
    <p role="status">{{ message() }}</p>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 0.6rem;
    }
    button {
      width: 100%;
      padding: 0;
      border: 0;
      background: none;
      cursor: pointer;
      touch-action: manipulation;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
    }
    p {
      min-height: 1.5em;
      margin: 0;
      font-weight: 650;
      text-align: center;
    }
    .net {
      transform-box: fill-box;
      transform-origin: 50% 0;
    }
    .swish {
      animation: swish 0.5s ease-out;
    }
    @keyframes swish {
      30% {
        transform: scale(1.12, 1.25);
      }
      60% {
        transform: scale(0.94, 0.8);
      }
    }
  `,
})
export class Hoop {
  private readonly window = inject(DOCUMENT).defaultView;
  private frame = 0;
  private before = 0;
  private turn = 0;
  private idle = 0;
  private side = 1;

  /** Distance of the hoop from the middle. */
  protected readonly hoop = signal(0);
  /** Seconds since the ball left the hand, or null while it is there. */
  private readonly flight = signal<number | null>(null);
  private readonly landing = signal<Landing>('in');
  protected readonly streak = signal(0);
  protected readonly best = signal(0);
  protected readonly message = signal('Toca la pelota para tirar.');

  private readonly ball = computed(() => ballAt(this.flight() ?? 0, this.landing(), this.side));
  protected readonly place = computed(() => {
    const { x, y, size } = this.ball();
    const spin = (this.flight() ?? 0) * 260;
    return `translate(${(240 + x).toFixed(1)} ${(y - 18).toFixed(1)}) rotate(${spin.toFixed(1)}) scale(${size.toFixed(3)})`;
  });
  /** Coming down inside the hoop: behind the net. */
  protected readonly through = computed(() => {
    const seconds = this.flight();
    return seconds !== null && seconds > RISE && this.landing() === 'in' && this.ball().y < 250;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.window?.cancelAnimationFrame(this.frame));
  }

  protected shoot(): void {
    if (this.flight() !== null || !this.window) return;
    this.idle = 0;
    if (this.window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.score('in');
      if (this.streak() === 1) this.message.set('¡Adentro!');
      return;
    }
    this.landing.set('in');
    this.flight.set(0);
    if (this.frame) return;
    this.before = this.window.performance.now();
    this.frame = this.window.requestAnimationFrame(this.advance);
  }

  private readonly advance = (now: number): void => {
    // A tab that comes back does not jump ahead.
    const step = Math.min(0.05, Math.max(0, (now - this.before) / 1000));
    this.before = now;
    this.idle += step;
    this.moveHoop(step);
    this.moveBall(step);
    const resting = this.flight() === null && (this.idle > PATIENCE || this.hoop() === 0);
    const waiting = resting && (this.idle > PATIENCE || !this.streak());
    this.frame = waiting ? 0 : this.window!.requestAnimationFrame(this.advance);
  };

  private moveHoop(step: number): void {
    // It holds still while the ball comes down, so that the ball stays in the net.
    if ((this.flight() ?? 0) > RISE) return;
    if (this.streak()) {
      const lap = Math.max(1.7, 4.2 - this.streak() * 0.3);
      this.turn += (step * 2 * Math.PI) / lap;
      this.hoop.set(REACH * Math.sin(this.turn));
      return;
    }
    this.turn = 0;
    this.hoop.update((x) => (Math.abs(x) < 0.5 ? 0 : x * Math.exp(-6 * step)));
  }

  private moveBall(step: number): void {
    const before = this.flight();
    if (before === null) return;
    const now = before + step;
    if (before < RISE && now >= RISE) this.score(land(this.hoop()));
    this.flight.set(now < THROW ? now : null);
  }

  private score(landing: Landing): void {
    this.side = this.hoop() > 0 ? -1 : 1;
    this.landing.set(landing);
    if (landing !== 'in') {
      this.streak.set(0);
      this.message.set(
        this.best() > 1
          ? `Casi. Tu récord es de ${this.best()} seguidas.`
          : 'Casi. Intenta otra vez.',
      );
      return;
    }
    this.streak.update((streak) => streak + 1);
    this.best.update((best) => Math.max(best, this.streak()));
    this.message.set(
      this.streak() > 1 ? `${this.streak()} seguidas.` : '¡Adentro! Ahora el aro se mueve.',
    );
  }
}
