import { Component, inject } from '@angular/core';
import { ModeService } from '../mode/mode.service';
import { ReaperClip } from './reaper-clip';

/** The Reaper cuts the professional page open. Only there while the mode changes; see styles.css. */
@Component({
  selector: 'app-scythe-cut',
  imports: [ReaperClip],
  template: `
    @if (mode.cutting()) {
      <div class="cut"><app-reaper-clip name="slash" [once]="true" /></div>
    }
  `,
  styles: `
    /* The blade crosses at 72% of the drawing, which has to meet the cut at 60% of the screen. */
    .cut {
      --size: min(72vh, 62vw + 10rem);
      position: fixed;
      z-index: 20;
      top: calc(60vh - var(--size) * 0.72);
      left: 50%;
      height: var(--size);
      translate: -48% 0;
      view-transition-name: scythe;
      pointer-events: none;
      animation:
        rush-in 0.12s ease-out,
        rush-out 0.16s 0.64s ease-in forwards;
    }
    @keyframes rush-in {
      from {
        transform: translateX(-100vw);
      }
    }
    /* Out on the side from which he then walks into the cover. */
    @keyframes rush-out {
      to {
        transform: translateX(120vw);
      }
    }
    app-reaper-clip {
      height: 100%;
    }
  `,
})
export class ScytheCut {
  protected readonly mode = inject(ModeService);
}
