import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { FavouriteGroup, FavouriteTitle } from '../profile/profile';

/** Address of YouTube's player for a video link, or null when it is not one. */
export function videoUrl(link: string | undefined): string | null {
  const id = /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(link ?? '')?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

/** Titles to pick from, and pictures of the chosen one. Starts with the first. */
@Component({
  selector: 'app-favourites',
  template: `
    <article class="panel">
      <div class="art"></div>
      <div class="titles">
        @for (group of groups(); track group.group) {
          <h3>{{ group.group }}</h3>
          <ul>
            @for (title of group.titles; track title.name) {
              <li>
                <button
                  type="button"
                  [attr.aria-pressed]="title === current()"
                  (click)="choose(title)"
                >
                  {{ title.name }}
                </button>
              </li>
            }
          </ul>
        }
      </div>
      <div class="view" #view aria-live="polite">
        <!-- Keyed by title, so that one title's pictures never linger under another's name. -->
        @for (title of shown(); track title.name) {
          @if (title.player) {
            <!-- Requested from YouTube only now that the title has been chosen. -->
            <iframe
              [src]="title.player"
              [title]="'Video de ' + title.name"
              allow="encrypted-media; fullscreen; picture-in-picture"
              referrerpolicy="strict-origin-when-cross-origin"
            ></iframe>
          } @else {
            @for (image of title.images; track image.src) {
              <div class="panel frame">
                <div class="art">
                  <img
                    [src]="image.src"
                    [alt]="image.alt"
                    [width]="image.width"
                    [height]="image.height"
                    loading="lazy"
                  />
                </div>
              </div>
            }
          }
          <p>
            <strong>{{ title.name }}</strong>
            <a [href]="title.credit.url" target="_blank" rel="noopener">{{ title.credit.text }}</a>
          </p>
        }
      </div>
    </article>
  `,
  styleUrl: './favourites.css',
})
export class Favourites {
  readonly groups = input.required<FavouriteGroup[]>();

  private readonly sanitizer = inject(DomSanitizer);
  private readonly view = viewChild.required<ElementRef<HTMLElement>>('view');
  private readonly chosen = signal<FavouriteTitle | null>(null);

  protected readonly current = computed(() => this.chosen() ?? this.groups()[0]?.titles[0]);
  protected readonly shown = computed(() => {
    const title = this.current();
    const url = videoUrl(title?.video);
    // Safe to trust: videoUrl only builds addresses of YouTube's own player.
    const player = url && this.sanitizer.bypassSecurityTrustResourceUrl(url);
    return title ? [{ ...title, player }] : [];
  });

  protected choose(title: FavouriteTitle): void {
    this.chosen.set(title);
    // On a phone the pictures sit below the list and may be off the screen.
    this.view().nativeElement.scrollIntoView?.({ block: 'nearest' });
  }
}
