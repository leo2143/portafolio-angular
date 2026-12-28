import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import projectsJson from '../../../public/data/projects.json';
import { Project } from './project';
import { filterProjects, neighbours, paginate, panelRows, tally } from './project-queries';
import { PROJECTS_URL, ProjectsService } from './projects.service';
import { contrast, projectInk, readableInk } from './readable-ink';

const project = (slug: string, extra: Partial<Project> = {}): Project => ({
  slug,
  title: slug,
  summary: '',
  kind: 'Web',
  color: '#501537',
  stack: [],
  links: [],
  sections: [],
  ...extra,
});

describe('ProjectsService', () => {
  let service: ProjectsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PROJECTS_URL, useValue: 'https://api.test/projects' },
      ],
    });
    service = TestBed.inject(ProjectsService);
    http = TestBed.inject(HttpTestingController);
  });

  it('reads the configured URL once and finds projects by slug', async () => {
    const found = firstValueFrom(service.bySlug('b'));
    const missing = firstValueFrom(service.bySlug('nope'));
    http.expectOne('https://api.test/projects').flush([project('a'), project('b')]);
    expect((await found)?.slug).toBe('b');
    expect(await missing).toBeUndefined();
    http.verify();
  });

  it('asks again after a failed request', async () => {
    const failed = firstValueFrom(service.list()).catch(() => 'failed');
    http.expectOne('https://api.test/projects').flush('', { status: 500, statusText: 'Error' });
    expect(await failed).toBe('failed');

    const retried = firstValueFrom(service.list());
    http.expectOne('https://api.test/projects').flush([project('a')]);
    expect(await retried).toHaveLength(1);
  });
});

describe('project queries', () => {
  it('lays panels out in rows of three and two until every item has a place', () => {
    expect(panelRows([1, 2, 3, 4, 5, 6, 7, 8])).toEqual([
      [1, 2, 3],
      [4, 5],
      [6, 7, 8],
    ]);
    expect(panelRows([1])).toEqual([[1]]);
    expect(panelRows([])).toEqual([]);
  });

  it('cuts a list into pages and keeps odd page numbers in range', () => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    expect(paginate(items, 1)).toEqual({ items: [1, 2, 3, 4, 5], number: 1, count: 2 });
    expect(paginate(items, 2)).toEqual({ items: [6, 7], number: 2, count: 2 });
    expect(paginate(items, 99).number).toBe(2);
    expect(paginate(items, -3).number).toBe(1);
    expect(paginate(items, NaN).number).toBe(1);
    expect(paginate(items.slice(0, 5), 1).count).toBe(1);
    expect(paginate([], 1)).toEqual({ items: [], number: 1, count: 1 });
  });

  const projects = [
    project('a', { kind: 'Web', stack: ['Angular', 'RxJS'] }),
    project('b', { kind: 'API', stack: ['Java'] }),
    project('c', { kind: 'Web', stack: ['Angular'] }),
  ];

  it('combines kind and technology filters', () => {
    expect(filterProjects(projects, {}).map((p) => p.slug)).toEqual(['a', 'b', 'c']);
    expect(filterProjects(projects, { kind: 'Web', tech: 'RxJS' }).map((p) => p.slug)).toEqual([
      'a',
    ]);
    expect(filterProjects(projects, { kind: 'API', tech: 'Angular' })).toEqual([]);
  });

  it('counts values, most frequent first', () => {
    expect(tally(projects.flatMap((p) => p.stack))).toEqual([
      { name: 'Angular', count: 2 },
      { name: 'Java', count: 1 },
      { name: 'RxJS', count: 1 },
    ]);
  });

  it('wraps around when looking for neighbours', () => {
    expect(neighbours(projects, 'a')).toEqual({ previous: projects[2], next: projects[1] });
    expect(neighbours(projects, 'c')).toEqual({ previous: projects[1], next: projects[0] });
    expect(neighbours([projects[0]], 'a')).toEqual({});
  });
});

describe('projects.json', () => {
  const projects = projectsJson as Project[];

  it('has unique, URL-safe slugs', () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('uses case colours that keep their text readable', () => {
    for (const project of projects) {
      const ink = projectInk(project);
      expect(project.color, project.slug).toMatch(/^#[0-9a-f]{6}$/i);
      expect(ink, project.slug).toMatch(/^#[0-9a-f]{6}$/i);
      expect(contrast(project.color, ink), project.slug).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('prefers the ink of a brand over the derived one', () => {
    expect(projectInk({ color: '#003844', ink: '#f7f6f2' })).toBe('#f7f6f2');
    expect(projectInk({ color: '#003844' })).toBe(readableInk('#003844'));
  });
});
