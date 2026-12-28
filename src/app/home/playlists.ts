import { Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Playlist } from '../profile/profile';

/** Address of Spotify's player for a playlist link, or null when it is not one. */
export function playerUrl(link: string): string | null {
  const id =
    /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/([A-Za-z0-9]+)(?:[?#]|$)/.exec(
      link,
    )?.[1];
  return id ? `https://open.spotify.com/embed/playlist/${id}` : null;
}

/** Playlists to pick from. Nothing is requested from Spotify until one is chosen. */
@Component({
  selector: 'app-playlists',
  template: `
    <article class="panel">
      <div class="art"></div>
      <div>
        <h3>Dale play</h3>
        <ul>
          @for (playlist of playable(); track playlist.url) {
            <li>
              <button
                type="button"
                [attr.aria-pressed]="playlist.url === chosen()?.url"
                (click)="chosen.set(playlist)"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 2.500 21 12 5 21.500Z" />
                </svg>
                {{ playlist.name }}
              </button>
            </li>
          }
        </ul>
      </div>
      <div class="player" aria-live="polite">
        <!-- A new frame per playlist, so that the browser's back button is left alone. -->
        @for (playlist of players(); track playlist.url) {
          <iframe
            [src]="playlist.player"
            [title]="'Reproductor de Spotify: ' + playlist.name"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          ></iframe>
        } @empty {
          <svg class="record" viewBox="-100 -100 200 200" aria-hidden="true">
            <circle r="96" />
            <g>
              <circle r="82" />
              <circle r="70" />
              <circle r="58" />
              <circle r="46" />
            </g>
            <path
              d="M-78-38A87 87 0 0 1-38-78L-20-41A46 46 0 0 0-41-20ZM78 38A87 87 0 0 1 38 78L20 41A46 46 0 0 0 41 20Z"
            />
            <circle class="label" r="33" />
            <circle r="6" />
          </svg>
          <p>Elige una playlist para escucharla aquí.</p>
        }
      </div>
    </article>
  `,
  styleUrl: './playlists.css',
})
export class Playlists {
  readonly playlists = input.required<Playlist[]>();

  private readonly sanitizer = inject(DomSanitizer);
  protected readonly chosen = signal<Playlist | null>(null);
  protected readonly playable = computed(() =>
    this.playlists().filter((playlist) => playerUrl(playlist.url)),
  );
  protected readonly players = computed(() => {
    const playlist = this.chosen();
    const url = playlist && playerUrl(playlist.url);
    // Safe to trust: playerUrl only builds addresses of Spotify's own player.
    return url ? [{ ...playlist, player: this.sanitizer.bypassSecurityTrustResourceUrl(url) }] : [];
  });
}
