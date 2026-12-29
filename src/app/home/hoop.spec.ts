import { TestBed } from '@angular/core/testing';
import { ballAt, Hoop, land, RISE, THROW } from './hoop';

describe('hoop', () => {
  it('counts a basket only when the hoop is where the ball comes down', () => {
    expect([0, 22, -22].map(land)).toEqual(['in', 'in', 'in']);
    expect([23, -72].map(land)).toEqual(['rim', 'rim']);
    expect([73, -120].map(land)).toEqual(['air', 'air']);
  });

  it('throws the ball over the rim and brings it back to the hand', () => {
    const hand = ballAt(0, 'in');
    for (const landing of ['in', 'rim', 'air'] as const) {
      const highest = Math.min(
        ...Array.from({ length: 50 }, (_, step) => ballAt((step / 50) * RISE, landing).y),
      );
      expect(highest).toBeLessThan(ballAt(RISE, landing).y - 80);
      const back = ballAt(THROW, landing, -1);
      expect(back.x).toBeCloseTo(hand.x);
      expect(back.y).toBeCloseTo(hand.y);
      expect(back.size).toBeCloseTo(hand.size);
    }
    expect(ballAt(RISE + 0.3, 'rim', -1).x).toBeLessThan(0);
    expect(ballAt(RISE + 0.3, 'rim', 1).x).toBeGreaterThan(0);
  });

  it('plays with frames: the first throw goes in and the hoop starts to move', async () => {
    const fixture = TestBed.createComponent(Hoop);
    const frames: FrameRequestCallback[] = [];
    const request = window.requestAnimationFrame.bind(window);
    // Angular asks for frames too: those go on as usual.
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) =>
      frame === fixture.componentInstance['advance'] ? frames.push(frame) : request(frame),
    );
    let now = performance.now();
    const pass = (seconds: number) => {
      for (let left = seconds; left > 0 && frames.length; left -= 0.02)
        frames.shift()!((now += 20));
    };
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const status = () => (fixture.detectChanges(), page.querySelector('p')!.textContent);
    const button = page.querySelector('button')!;
    expect(status()).toBe('Toca la pelota para tirar.');
    expect(frames).toHaveLength(0);

    button.click();
    button.click(); // One ball: a second press changes nothing.
    pass(THROW + 0.1);
    expect(status()).toBe('¡Adentro! Ahora el aro se mueve.');
    expect(frames).toHaveLength(1);

    // Left alone, it stops asking for frames.
    pass(15);
    expect(frames).toHaveLength(0);
    vi.restoreAllMocks();
  });

  it('scores without any movement for whoever prefers less motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const fixture = TestBed.createComponent(Hoop);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p').textContent).toBe('2 seguidas.');
    vi.unstubAllGlobals();
  });
});
