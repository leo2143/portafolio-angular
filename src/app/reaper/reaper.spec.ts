import { TestBed } from '@angular/core/testing';
import { Soulsito } from '../home/soulsito';
import { ReaperClip } from './reaper-clip';

/** The test browser has no image decoder, so each case says how it answers. */
function decoder(decode: () => Promise<void>): void {
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: decode,
  });
}

async function settle(fixture: { whenStable(): Promise<unknown> }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

describe('reaper', () => {
  afterEach(() => Reflect.deleteProperty(HTMLImageElement.prototype, 'decode'));

  it('keeps the still drawing when the sheet cannot be loaded, and tries again next time', async () => {
    const show = async () => {
      const fixture = TestBed.createComponent(ReaperClip);
      fixture.componentRef.setInput('name', 'lean');
      fixture.componentRef.setInput('still', '/still.webp');
      await settle(fixture);
      return fixture.nativeElement as HTMLElement;
    };
    decoder(() => Promise.reject(new Error('offline')));
    const offline = await show();
    expect(offline.classList).not.toContain('ready');
    expect(offline.style.backgroundImage).toContain('/still.webp');

    decoder(() => Promise.resolve());
    const online = await show();
    expect(online.classList).toContain('ready');
    expect(online.style.backgroundImage).toContain('/soulsito/reaper-lean.webp');
  });

  it('waves once when greeted and then rests again', async () => {
    decoder(() => Promise.resolve());
    const fixture = TestBed.createComponent(Soulsito);
    await settle(fixture);
    const clip = () => fixture.nativeElement.querySelector('app-reaper-clip') as HTMLElement;
    expect(clip().style.backgroundImage).toContain('reaper-idle');

    fixture.nativeElement.querySelector('button').click();
    await settle(fixture);
    expect(clip().style.backgroundImage).toContain('reaper-wave');
    expect(clip().classList).toContain('once');

    const end = new Event('animationend');
    Object.assign(end, { animationName: 'scope_down' });
    clip().dispatchEvent(end);
    await settle(fixture);
    expect(clip().style.backgroundImage).toContain('reaper-idle');
  });
});
