import { Component, computed, input } from '@angular/core';
import { Profile } from '../profile/profile';

/** Informal mode: who Leo is by day and by night, in two frames, and what both of them like. */
@Component({
  selector: 'app-day-and-night',
  template: `
    <article class="panel day">
      <div class="art">
        @if (photo(); as photo) {
          <img [src]="photo.src" [alt]="photo.alt" [width]="photo.width" [height]="photo.height" />
        } @else {
          <svg viewBox="0 0 600 440" aria-hidden="true">
            <circle class="rises" cx="330" cy="170" r="150" fill="#f6efd9" />
            <g stroke="#101113" stroke-width="7" stroke-linejoin="round">
              <path d="M280 300h90l14 62H266Z" fill="#8f9cd6" />
              <rect x="140" y="70" width="370" height="236" fill="#8f9cd6" />
              <rect x="162" y="92" width="326" height="192" fill="#101113" />
              <path d="M-40 362h680v400H-40Z" fill="#b5642f" />
              <path d="M62 290h64v72H62Zm0 14c-34-2-34 44 0 42" fill="#f6efd9" />
            </g>
            <g class="code" fill="none" stroke-width="11">
              <path d="M186 124h70M276 124h44" stroke="#f2c75c" />
              <path d="M212 154h120M352 154h60" stroke="#a5c28d" />
              <path d="M212 184h54M286 184h136" stroke="#8f9cd6" />
              <path d="M240 214h96" stroke="#f6efd9" />
              <path d="M186 244h40" stroke="#f2c75c" />
            </g>
            <path
              class="steam"
              d="M80 268c-12-16 12-24 0-42M106 268c-12-16 12-24 0-42"
              fill="none"
              stroke="#101113"
              stroke-width="6"
              stroke-linecap="round"
            />
          </svg>
        }
      </div>
      <div class="note">
        <h3>De día</h3>
        <p>{{ about().day }}</p>
      </div>
    </article>

    <article class="panel night">
      <div class="art">
        <div class="moon rises"></div>
        <img
          src="/soulsito/standing.webp"
          alt="Soulsito de pie con su guadaña, delante de la luna"
          width="360"
          height="907"
          loading="lazy"
        />
      </div>
      <div class="note">
        <h3>De noche</h3>
        <p>{{ about().night }}</p>
      </div>
    </article>

    <div class="panel likes">
      <div class="art"></div>
      <p>{{ about().likes }}</p>
    </div>
  `,
  styleUrl: './day-and-night.css',
})
export class DayAndNight {
  readonly profile = input.required<Profile>();

  protected readonly about = computed(() => this.profile().casualAbout);
  protected readonly photo = computed(() => this.profile().casualPhoto ?? this.profile().photo);
}
