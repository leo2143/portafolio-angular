import { TestBed } from '@angular/core/testing';
import { Favourites, videoUrl } from './favourites';

const image = (src: string) => ({ src, alt: src, width: 16, height: 9 });
const credit = { text: 'Origen', url: 'https://example.com/' };
const groups = [
  {
    group: 'Anime',
    titles: [
      { name: 'Uno', images: [image('/1a.webp'), image('/1b.webp')], credit },
      { name: 'Dos', images: [image('/2a.webp')], credit },
    ],
  },
  {
    group: 'Películas',
    titles: [{ name: 'Tres', video: 'https://www.youtube.com/watch?v=AAAAAAAAAAA', credit }],
  },
];

describe('favourites', () => {
  it('builds player addresses from YouTube video links only', () => {
    expect(videoUrl('https://www.youtube.com/watch?v=0pdqf4P9MB8')).toBe(
      'https://www.youtube-nocookie.com/embed/0pdqf4P9MB8',
    );
    expect(videoUrl('https://www.youtube.com/@soulsitosz')).toBeNull();
    expect(videoUrl('https://example.com/watch?v=0pdqf4P9MB8')).toBeNull();
    expect(videoUrl('javascript:alert(1)')).toBeNull();
    expect(videoUrl(undefined)).toBeNull();
  });

  it('shows the pictures of the chosen title, starting with the first', async () => {
    const fixture = TestBed.createComponent(Favourites);
    fixture.componentRef.setInput('groups', groups);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const buttons = [...page.querySelectorAll('button')];
    const pictures = () => [...page.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    const pressed = () => buttons.map((button) => button.getAttribute('aria-pressed'));

    expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Uno', 'Dos', 'Tres']);
    expect(pressed()).toEqual(['true', 'false', 'false']);
    expect(pictures()).toEqual(['/1a.webp', '/1b.webp']);
    expect(page.querySelector('.view a')?.getAttribute('href')).toBe(credit.url);

    buttons[1].click();
    await fixture.whenStable();
    expect(pressed()).toEqual(['false', 'true', 'false']);
    expect(pictures()).toEqual(['/2a.webp']);
    expect(page.querySelector('iframe')).toBeNull();

    buttons[2].click();
    await fixture.whenStable();
    expect(pictures()).toEqual([]);
    expect(page.querySelector('iframe')?.src).toBe(
      'https://www.youtube-nocookie.com/embed/AAAAAAAAAAA',
    );
  });
});
