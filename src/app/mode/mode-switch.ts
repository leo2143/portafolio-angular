import { Component, inject } from '@angular/core';
import { ModeService } from './mode.service';

@Component({
  selector: 'app-mode-switch',
  template: `
    <fieldset>
      <legend class="visually-hidden">Modo del portafolio</legend>
      <label>
        <input
          type="radio"
          name="mode"
          value="professional"
          [checked]="!mode.casual()"
          (change)="mode.set('professional')"
        />
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 2h8l-2 5.500h-4ZM9.700 9h4.600L17 18l-5 4.500L7 18Z" />
          </svg>
          Profesional
        </span>
      </label>
      <label>
        <input
          type="radio"
          name="mode"
          value="casual"
          [checked]="mode.casual()"
          (change)="mode.set('casual')"
        />
        <span>
          <img src="/soulsito/icon.webp" alt="" width="256" height="256" />
          Informal
        </span>
      </label>
    </fieldset>
  `,
  styles: `
    fieldset {
      position: relative;
      display: grid;
      grid-template-columns: 1fr 1fr;
      margin: 0;
      padding: 0;
      border: 2px solid var(--fg);
    }
    /* The block stretches over to the chosen word: the far edge leaves first. */
    fieldset::before {
      content: '';
      position: absolute;
      inset: 0 50% 0 0;
      background: var(--accent);
      transition:
        left 0.5s 0.08s var(--spin),
        right 0.28s var(--spin);
    }
    fieldset:has(input[value='casual']:checked)::before {
      inset: 0 0 0 50%;
      transition:
        right 0.28s var(--spin),
        left 0.5s 0.08s var(--spin);
    }
    label {
      position: relative;
      cursor: pointer;
    }
    input {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }
    span {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      min-height: 44px;
      padding: 0.35rem 1rem 0.35rem 0.8rem;
      font-family: var(--display);
      font-size: 0.95rem;
      font-weight: 800;
      font-stretch: 80%;
      line-height: 1.3;
      transition: color 0.3s;
    }
    svg,
    img {
      flex: none;
      width: 1.5rem;
      height: 1.5rem;
    }
    svg {
      fill: currentColor;
    }
    /* The other mode invites: its picture tilts under the pointer. */
    label:hover input:not(:checked) + span > :first-child {
      rotate: -14deg;
      scale: 1.15;
    }
    span > :first-child {
      transition:
        rotate 0.35s var(--slam),
        scale 0.35s var(--slam);
    }
    input:checked + span {
      color: var(--on-accent);
    }
    input:focus-visible + span {
      outline: 3px solid var(--focus);
      outline-offset: 4px;
    }
    /* Professional: the same choice on a rail of dark glass. */
    :host-context(:root:not([data-mode='casual'])) {
      & fieldset {
        height: 100%;
        border: 0;
      }
      & fieldset::before {
        inset-block: 5px;
        left: 5px;
        border-radius: 99px;
      }
      & span {
        min-height: 46px;
        padding-inline: 1rem 1.2rem;
        border-radius: 99px;
        font-weight: 600;
        font-stretch: 100%;
        letter-spacing: -0.01em;
      }
      & svg {
        width: 1.2rem;
        height: 1.2rem;
      }
    }
    @media (max-width: 430px) {
      span {
        gap: 0.35rem;
        padding-inline: 0.55rem 0.7rem;
        font-size: 0.86rem;
      }
    }
    @media (max-width: 359px) {
      svg,
      img {
        display: none;
      }
    }
  `,
})
export class ModeSwitch {
  protected readonly mode = inject(ModeService);
}
