import { TestBed } from '@angular/core/testing';
import { Playlists, playerUrl } from './playlists';

const rock = { name: 'Rock', url: 'https://open.spotify.com/playlist/AAA111?si=x' };
const jazz = { name: 'Jazz', url: 'https://open.spotify.com/intl-es/playlist/BBB222' };

describe('playlists', () => {
  it('builds player addresses from playlist links only', () => {
    expect(playerUrl(rock.url)).toBe('https://open.spotify.com/embed/playlist/AAA111');
    expect(playerUrl(jazz.url)).toBe('https://open.spotify.com/embed/playlist/BBB222');
    expect(playerUrl('https://open.spotify.com/user/someone')).toBeNull();
    expect(playerUrl('https://example.com/playlist/AAA111')).toBeNull();
    expect(playerUrl('javascript:alert(1)')).toBeNull();
  });

  it('loads the player of the chosen playlist, and none before that', async () => {
    const fixture = TestBed.createComponent(Playlists);
    fixture.componentRef.setInput('playlists', [
      rock,
      { name: 'Perfil', url: 'https://open.spotify.com/user/someone' },
      jazz,
    ]);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const buttons = [...page.querySelectorAll('button')];
    expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Rock', 'Jazz']);
    expect(page.querySelector('iframe')).toBeNull();

    buttons[1].click();
    await fixture.whenStable();
    expect(page.querySelectorAll('iframe')).toHaveLength(1);
    expect(page.querySelector('iframe')?.src).toBe(
      'https://open.spotify.com/embed/playlist/BBB222',
    );
    expect(buttons.map((button) => button.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
  });
});
