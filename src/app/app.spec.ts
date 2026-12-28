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
    expect(page.querySelector('app-project-wheel .more a')?.getAttribute('href')).toBe(
      '/proyectos',
    );
  });

  it('turns the wheel both ways and past the ends', async () => {
    const page = await visit('/');
    const title = () => page.querySelector('app-project-wheel h2')?.textContent;
    const press = (label: string) => {
      page.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click();
      TestBed.tick();
    };
    const featured = projects.filter((project) => project.featured);
    expect(title()).toBe(featured[0].title);
    press('Proyecto anterior');
    expect(title()).toBe(featured.at(-1)!.title);
    press('Proyecto siguiente');
    press('Proyecto siguiente');
    expect(title()).toBe(featured[1].title);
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
    expect(page.querySelector('header img')?.getAttribute('src')).toBe(
      '/projects/nuri-task/cover.png',
    );
    expect(page.querySelectorAll('.gallery img')).toHaveLength(7);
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
  });
});
