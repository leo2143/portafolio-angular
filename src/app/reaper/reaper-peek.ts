import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { ReaperClip } from './reaper-clip';

/** The Reaper leans in from the right edge with a thumbs up, once it is well inside the screen. */
@Component({
  selector: 'app-reaper-peek',
  imports: [ReaperClip],
  template: `
    @if (seen()) {
      <div class="edge"><app-reaper-clip name="lean" [once]="true" /></div>
    }
  `,
  styles: `
    :host {
      display: block;
      overflow: clip;
    }
    app-reaper-clip {
      height: 100%;
      margin-left: auto;
    }
    /* The staff ends up just behind the edge, so that the edge is what he holds on to. */
    .edge {
      height: 100%;
      translate: min(4.5vh, 2.5rem) 0;
    }
    .edge:has(.ready) {
      animation: enter 0.45s var(--spin);
    }
    @keyframes enter {
      from {
        translate: 100% 0;
      }
    }
  `,
})
export class ReaperPeek {
  protected readonly seen = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyed = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.seen.set(true);
        return;
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          this.seen.set(true);
          observer.disconnect();
        },
        { threshold: 0.45 },
      );
      observer.observe(host);
      destroyed.onDestroy(() => observer.disconnect());
    });
  }
}
