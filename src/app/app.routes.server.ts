import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { ProjectsService } from './projects/projects.service';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'proyectos', renderMode: RenderMode.Prerender },
  {
    path: 'proyectos/:slug',
    renderMode: RenderMode.Prerender,
    // Projects added to the data source after a build still open: the browser renders them.
    fallback: PrerenderFallback.Client,
    async getPrerenderParams() {
      const projects = await firstValueFrom(inject(ProjectsService).list());
      return projects.map(({ slug }) => ({ slug }));
    },
  },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
