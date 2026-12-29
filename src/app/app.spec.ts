import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import profile from '../../public/data/profile.json';
import projects from '../../public/data/projects.json';
import { App } from './app';
import { routes } from './app.routes';

async function visit(url: string, respond: 'ok' | 'fail' = 'ok'): Promise<HTMLElement> {
  const harness = await RouterTestingHarness.create();
  const http = TestBed.inject(HttpTestingController);
  const navigation = harness.navigateByUrl(url);
  // Resolvers issue their requests on a later turn, once the lazy route is known.
  const answered = setInterval(() => {
    for (const request of http.match(() => true)) {
      if (request.cancelled) continue;
      if (request.request.url.includes('profile')) request.flush(profile);
      else if (respond === 'ok') request.flush(projects);
      else request.flush('', { status: 503, statusText: 'Unavailable' });
    }
  }, 1);
  await navigation;
  clearInterval(answered);
  await harness.fixture.whenStable();
  return harness.routeNativeElement!;
}

function configure(): void {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter(routes, withComponentInputBinding()),
    ],
  });
}

describe('portfolio', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['mode'];
    configure();
  });

  it('lists every project, five at a time, and links each one to its detail page', async () => {
    const seen: (string | null)[] = [];
    for (const [url, size] of [
      ['/proyectos', 5],
      ['/proyectos?pagina=2', 5],
      ['/proyectos?pagina=3', 4],
    ] as const) {
      const page = await visit(url);
      const links = [...page.querySelectorAll('h2 a')].map((a) => a.getAttribute('href'));
      expect(links).toHaveLength(size);
      expect(page.querySelector('.pager [aria-current]')?.textContent).toBe(
        `${Math.floor(seen.length / 5) + 1}`,
      );
      seen.push(...links);
      TestBed.resetTestingModule();
      configure();
    }
    expect(seen).toEqual(projects.map((project) => `/proyectos/${project.slug}`));
  });

  it('starts a filter on its first page and keeps it while turning pages', async () => {
    const page = await visit('/proyectos?tecnologia=CSS&pagina=2');
    const href = (selector: string) => page.querySelector(selector)?.getAttribute('href');
    expect(href('.pager [rel="prev"]')).toBe('/proyectos?tecnologia=CSS');
    for (const kind of page.querySelectorAll('.filters nav a')) {
      expect(kind.getAttribute('href')).not.toContain('pagina');
    }
  });

  it('explains a project before listing its facts', async () => {
    const page = await visit('/proyectos/poke-nfts');
    const text = page.querySelector('.statement')!;
    expect(text.textContent?.trim().replace(/\s+/g, ' ')).toBe(
      projects.find((project) => project.slug === 'poke-nfts')!.sections[0].paragraphs![0],
    );
    const facts = page.querySelector('dl')!;
    expect(text.compareDocumentPosition(facts)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect([...facts.querySelectorAll('dt')].map((term) => term.textContent)).toEqual([
      'Tipo',
      'Año',
      'Tecnologías',
    ]);
    expect(facts.querySelector('a')?.getAttribute('href')).toBe('/proyectos?tecnologia=JavaScript');
  });

  const names = (page: HTMLElement, selector: string) =>
    [...page.querySelectorAll<HTMLImageElement>(selector)].map((image) =>
      image.src.split('/').pop(),
    );

  it('opens a professional project on the whole site and goes on with the other screens', async () => {
    const page = await visit('/proyectos/terry-store');
    expect(page.querySelector('app-project-manga')).toBeNull();
    expect(names(page, '.window img')).toEqual(['page.webp']);
    expect(page.querySelector('.window figcaption')?.textContent).toBe(
      'terry-store.infinityfreeapp.com',
    );
    expect(names(page, '.reel img')).toEqual(['catalog.jpg', 'product.jpg', 'mobile.jpg']);
    expect([...page.querySelectorAll('.chapters h2')].map((title) => title.textContent)).toEqual([
      'Qué incluye',
    ]);
  });

  it('opens a professional project without screens on its cover', async () => {
    const page = await visit('/proyectos/music-taste');
    expect(names(page, '.window img')).toEqual(['cover.jpg']);
    expect(page.querySelector('.window figcaption')).toBeNull();
    expect(page.querySelector('.reel')).toBeNull();
    // Its first section is a list, so there is no statement and nothing is left out.
    expect(page.querySelector('.statement')).toBeNull();
    expect(page.querySelectorAll('.chapters section')).toHaveLength(2);
  });

  it('tells an informal project as a manga page with its first screens by the text', async () => {
    localStorage.setItem('portfolio-mode', 'casual');
    const page = await visit('/proyectos/terry-store');
    expect(page.querySelector('app-project-case')).toBeNull();
    // Two texts, the screens and the facts: every block of the page is a panel.
    expect(page.querySelectorAll('.around a')).toHaveLength(2);
    expect(page.querySelectorAll('.body > .panel > .art')).toHaveLength(4);
    expect(page.querySelectorAll('.body > :not(.panel)')).toHaveLength(0);
    expect(names(page, '.stage img')).toEqual(['home.jpg', 'mobile.jpg']);
    expect(names(page, '.gallery img')).toEqual(['catalog.jpg', 'product.jpg']);
    expect([...page.querySelectorAll('dt')].map((term) => term.textContent)).toContain('Va sobre');
  });

  it('shows no empty stage or gallery for an informal project without screens', async () => {
    localStorage.setItem('portfolio-mode', 'casual');
    const page = await visit('/proyectos/block-app');
    expect(page.querySelector('.opening')).not.toBeNull();
    expect(page.querySelector('.stage')).toBeNull();
    expect(page.querySelector('.screens')).toBeNull();
  });

  it('returns from a project to the page of the list that holds it', async () => {
    const page = await visit('/proyectos/cinesfera');
    expect(page.querySelector('.back')?.getAttribute('href')).toBe('/proyectos?pagina=3');
  });

  it('leaves out what is still to be provided', async () => {
    const page = await visit('/');
    const contact = page.querySelector('#contacto dl')!;
    expect([...contact.querySelectorAll('dt')].map((term) => term.textContent)).toEqual([
      'Correo',
      'LinkedIn',
      'GitHub',
    ]);
    expect(page.querySelector('.photo')).toBeNull();
    expect(page.textContent).not.toContain('Pendiente');
  });

  it('features five projects at most on the home page', async () => {
    expect(projects.filter((project) => project.featured)).toHaveLength(5);
    const page = await visit('/');
    const links = [...page.querySelectorAll('app-project-wall li a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      ...projects
        .filter((project) => project.featured)
        .map((project) => `/proyectos/${project.slug}`),
      '/proyectos',
    ]);
    expect(links.at(-1)!.textContent).toContain(`Ver los ${projects.length} proyectos`);
  });

  it('puts the site of a project under its cover, or only the cover when it has no screens', async () => {
    const page = await visit('/proyectos?pagina=2');
    const screens = [...page.querySelectorAll('app-project-screen')].map((screen) => [
      ...screen.querySelectorAll('img'),
    ]);
    const files = screens.map((images) => images.map((image) => image.src.split('/').pop()));
    expect(files[0]).toEqual(['cover.jpg']);
    expect(files[2]).toEqual(['home.jpg', 'cover.jpg']);
  });

  it('lists the projects as strips in informal mode, with the site under the cover that is cut', async () => {
    localStorage.setItem('portfolio-mode', 'casual');
    const page = await visit('/proyectos?pagina=2');
    expect(page.querySelector('app-project-gallery')).toBeNull();
    const strips = [...page.querySelectorAll('app-project-strips li')];
    expect(strips.map((strip) => strip.querySelector('h2 a')?.getAttribute('href'))).toEqual(
      projects.slice(5, 10).map((project) => `/proyectos/${project.slug}`),
    );
    const files = (strip: Element) =>
      [...strip.querySelectorAll('img')].map((image) => image.src.split('/').pop());
    // Block App has no screens, so there is nothing to cut its cover open for.
    expect(files(strips[0])).toEqual(['cover.jpg']);
    expect(files(strips[2])).toEqual(['home.jpg', 'cover.jpg', 'cover.jpg']);
  });

  it('leads from a technology to its projects, only when there are some', async () => {
    localStorage.setItem('portfolio-mode', 'casual');
    const page = await visit('/');
    const links = [...page.querySelectorAll('#tecnologias a')];
    const used = new Set(projects.flatMap((project) => project.stack));
    const known = profile.strengths.flatMap((strength) => strength.technologies);
    expect(links.map((link) => link.textContent?.trim())).toEqual(
      known.filter((technology) => used.has(technology)),
    );
    expect(links[1].getAttribute('href')).toBe('/proyectos?tecnologia=Spring%20Boot');
    expect(page.querySelector('#tecnologias')?.textContent).toContain('LangGraph');
  });

  it('tells who Leo is by day and by night in informal mode', async () => {
    localStorage.setItem('portfolio-mode', 'casual');
    const page = await visit('/');
    const frames = [...page.querySelectorAll('#sobre-mi .panel')];
    expect(frames.map((frame) => frame.querySelector('p')?.textContent)).toEqual([
      profile.casualAbout.day,
      profile.casualAbout.night,
      profile.casualAbout.likes,
    ]);
  });

  it('sends the Reaper to look for a page that does not exist, in informal mode only', async () => {
    let page = await visit('/nada');
    expect(page.querySelector('.walker')).toBeNull();
    expect(page.querySelector('.panel')).toBeNull();
    TestBed.resetTestingModule();
    configure();
    localStorage.setItem('portfolio-mode', 'casual');
    page = await visit('/nada');
    expect(page.querySelector('.walker')).not.toBeNull();
    expect(page.querySelector('h1')?.textContent).toBe('Aquí no hay ninguna página');
  });

  it('ends a professional project on the next one and the way back', async () => {
    const page = await visit('/proyectos/star-wars');
    const links = [...page.querySelectorAll('app-project-next a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/proyectos/puente-papel',
      '/proyectos/nuri-task',
      '/proyectos',
    ]);
    expect(page.querySelector('.around')).toBeNull();
  });

  it('filters the list from the query string', async () => {
    const page = await visit('/proyectos?tecnologia=Vue');
    const titles = [...page.querySelectorAll('h2')].map((h2) => h2.textContent?.trim());
    expect(titles).toEqual(['Music Taste', 'El laboratorio del Profesor Stein']);
  });

  it('says so when no project matches the filters', async () => {
    const page = await visit('/proyectos?tipo=API&tecnologia=Vue');
    expect(page.textContent).toContain('Ningún proyecto combina esos dos filtros');
  });

  it('explains a project, shows its screens and links to the live site', async () => {
    const page = await visit('/proyectos/nuri-task');
    expect(page.querySelector('h1')?.textContent).toBe('Nuri Task');
    expect(page.textContent).toContain('La idea');
    expect(page.querySelectorAll('.window img, .reel img')).toHaveLength(7);
    const links = [...page.querySelectorAll<HTMLAnchorElement>('.links a')];
    expect(links.map((link) => link.classList.contains('live'))).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
    expect(links[0].getAttribute('href')).toBe('https://nuri-task-app.vercel.app');
    expect(links[2].getAttribute('href')).toContain('github.com');
  });

  it('points back to the list when the project does not exist', async () => {
    const page = await visit('/proyectos/no-existe');
    expect(page.querySelector('h1')?.textContent).toContain('no está en la lista');
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/proyectos');
  });

  it('offers a retry when the projects cannot be loaded', async () => {
    const page = await visit('/proyectos', 'fail');
    expect(page.textContent).toContain('No se pudieron cargar los proyectos');
    expect(page.querySelector('button')?.textContent).toContain('Volver a cargar');
  });

  it('offers in the bar only sections that the current mode has', async () => {
    await visit('/');
    const app = TestBed.createComponent(App);
    app.detectChanges();
    const page: HTMLElement = app.nativeElement;
    const labels = () => [...page.querySelectorAll('nav a')].map((a) => a.textContent?.trim());
    const missing = () =>
      [...page.querySelectorAll('nav a')]
        .map((a) => a.getAttribute('href')!.split('#')[1])
        .filter((id) => id && !document.getElementById(id));
    expect(labels()).toEqual(['Proyectos', 'Sobre mí', 'Recorrido', 'Contacto']);
    expect(missing()).toEqual([]);

    page.querySelector<HTMLInputElement>('input[value="casual"]')!.click();
    app.detectChanges();
    TestBed.tick();
    expect(labels()).toEqual(['Proyectos', 'Sobre mí', 'Hobbies', 'Contacto']);
    expect(missing()).toEqual([]);
  });

  it('switches to informal mode, remembers it and shows the hobbies', async () => {
    const page = await visit('/');
    expect(page.querySelector('#hobbies')).toBeNull();
    expect(page.querySelector('#formacion')).not.toBeNull();

    const app = TestBed.createComponent(App);
    app.detectChanges();
    app.nativeElement.querySelector('input[value="casual"]').click();
    TestBed.tick();

    expect(document.documentElement.dataset['mode']).toBe('casual');
    expect(localStorage.getItem('portfolio-mode')).toBe('casual');
    expect(document.querySelector('#hobbies')?.textContent).toContain('Kuroko no Basket');
    expect(document.querySelector('#formacion')).toBeNull();
    // The Reaper can be greeted, and his cut is gone when the change ends.
    expect(document.querySelector('app-soulsito button')?.ariaLabel).toContain('Saludar');
    expect(document.querySelector('app-scythe-cut .cut')).toBeNull();
  });
});
