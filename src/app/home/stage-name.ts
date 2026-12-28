import {
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  viewChildren,
} from '@angular/core';

/** How much wider, in font-stretch points, the letter under the pointer gets. */
const REACH = 60;

/**
 * The owner's name across the stage. Letters rise and widen from the middle
 * outwards on arrival, and stretch towards the mouse afterwards.
 */
@Component({
  selector: 'app-stage-name',
  template: `
    <span class="visually-hidden">{{ name() }}</span>
    <span class="line" aria-hidden="true">
      @for (word of words(); track $index) {
        <span class="word">
          @for (letter of word; track $index) {
            <span #letters class="letter" [style.--order]="letter.order">{{ letter.text }}</span>
          }
        </span>
      }
    </span>
  `,
  host: { '(pointermove)': 'pull($event)', '(pointerleave)': 'release()' },
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    /* At its resting width the name measures 11.6 times its own size. */
    .line {
      display: flex;
      gap: 0.2em;
      font-size: calc(100cqw / 11.6);
      line-height: 1;
      letter-spacing: -0.03em;
      white-space: nowrap;
    }
    .word {
      display: flex;
    }
    .letter {
      display: block;
      font-stretch: calc(108% + var(--pull, 0) * 1%);
      transition: font-stretch 0.45s var(--spin);
      animation:
        rise 0.262s calc(var(--order) * 0.105s) var(--spin) backwards,
        stretch 1.3s calc(var(--order) * 0.105s) var(--spin) backwards;
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(1.27em);
      }
    }
    @keyframes stretch {
      from {
        font-stretch: 50%;
      }
    }
    @media (max-width: 700px) {
      .line {
        flex-direction: column;
        gap: 0;
        font-size: calc(100cqw / 6);
        line-height: 0.95;
      }
    }
  `,
})
export class StageName {
  readonly name = input.required<string>();

  private readonly window = inject(DOCUMENT).defaultView;
  private readonly letters = viewChildren<ElementRef<HTMLElement>>('letters');

  protected readonly words = computed(() => {
    const words = this.name().split(' ');
    const middle = (words.join('').length - 1) / 2;
    let position = 0;
    return words.map((word) =>
      [...word].map((text) => ({ text, order: Math.floor(Math.abs(position++ - middle)) })),
    );
  });

  protected pull(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    if (this.window?.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = this.letters().map((letter) => letter.nativeElement);
    const closeness = letters.map((letter) => {
      const { left, width } = letter.getBoundingClientRect();
      return Math.exp(-(((event.clientX - left - width / 2) / (width * 1.8)) ** 2));
    });
    // What one letter gains the others give up, so the name keeps its length.
    const mean = closeness.reduce((sum, value) => sum + value, 0) / letters.length;
    letters.forEach((letter, index) =>
      letter.style.setProperty('--pull', ((closeness[index] - mean) * REACH).toFixed(1)),
    );
  }

  protected release(): void {
    for (const letter of this.letters()) letter.nativeElement.style.removeProperty('--pull');
  }
}
