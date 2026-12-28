import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Profile, ProfileService } from './profile/profile';
import { Project } from './projects/project';
import { ProjectsService } from './projects/projects.service';

const OWNER = 'Leonardo Orellana';

/** `null` means the projects could not be loaded; pages explain it and offer a retry. */
const projects: ResolveFn<Project[] | null> = () =>
  inject(ProjectsService)
    .list()
    .pipe(catchError(() => of(null)));

const profile: ResolveFn<Profile> = () => inject(ProfileService).get();

const projectTitle: ResolveFn<string> = (route: ActivatedRouteSnapshot) =>
  inject(ProjectsService)
    .bySlug(route.params['slug'])
    .pipe(
      map((project) => `${project?.title ?? 'Proyecto no encontrado'} | ${OWNER}`),
      catchError(() => of(OWNER)),
    );

export const routes: Routes = [
  {
    path: '',
    title: `${OWNER}, desarrollador full stack`,
    resolve: { projects, profile },
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'proyectos',
    title: `Proyectos | ${OWNER}`,
    resolve: { projects },
    loadComponent: () => import('./projects/list/project-list.page').then((m) => m.ProjectListPage),
  },
  {
    path: 'proyectos/:slug',
    title: projectTitle,
    resolve: { projects },
    loadComponent: () =>
      import('./projects/detail/project-detail.page').then((m) => m.ProjectDetailPage),
  },
  {
    path: '**',
    title: `Página no encontrada | ${OWNER}`,
    loadComponent: () => import('./layout/not-found.page').then((m) => m.NotFoundPage),
  },
];
