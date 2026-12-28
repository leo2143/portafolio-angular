import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { map, Observable, shareReplay, tap } from 'rxjs';
import { Project } from './project';

/** Point this at an API to replace the bundled JSON file. */
export const PROJECTS_URL = new InjectionToken<string>('PROJECTS_URL', {
  providedIn: 'root',
  factory: () => '/data/projects.json',
});

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly http = inject(HttpClient);
  private readonly url = inject(PROJECTS_URL);
  private projects$?: Observable<Project[]>;

  list(): Observable<Project[]> {
    this.projects$ ??= this.http.get<Project[]>(this.url).pipe(
      // A failed request must not be cached, so the next visit can retry.
      tap({ error: () => (this.projects$ = undefined) }),
      shareReplay(1),
    );
    return this.projects$;
  }

  bySlug(slug: string): Observable<Project | undefined> {
    return this.list().pipe(map((projects) => projects.find((project) => project.slug === slug)));
  }
}
