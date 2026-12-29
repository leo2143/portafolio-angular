import { Component, computed, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { DarkScreen } from '../../layout/dark-screen';
import { DeadEnd } from '../../layout/dead-end';
import { ModeService } from '../../mode/mode.service';
import { LoadError } from '../load-error';
import { Project } from '../project';
import { MAX_SHOWN, neighbours } from '../project-queries';
import { projectInk } from '../readable-ink';
import { ProjectCase } from './project-case';
import { ProjectManga } from './project-manga';
import { ProjectNext } from './project-next';

@Component({
  selector: 'app-project-detail-page',
  imports: [RouterLink, LoadError, DarkScreen, DeadEnd, ProjectCase, ProjectManga, ProjectNext],
  templateUrl: './project-detail.page.html',
  styleUrl: './project-detail.page.css',
})
export class ProjectDetailPage {
  /** From the route parameter and the route resolver. */
  readonly slug = input.required<string>();
  readonly projects = input.required<Project[] | null>();

  private readonly meta = inject(Meta);
  protected readonly mode = inject(ModeService);
  protected readonly ink = projectInk;

  protected readonly project = computed(() =>
    this.projects()?.find((project) => project.slug === this.slug()),
  );
  protected readonly around = computed(() => neighbours(this.projects() ?? [], this.slug()));
  /** Page of the full list that holds this project; the first one goes without a number. */
  protected readonly listPage = computed(() => {
    const index = this.projects()?.findIndex((project) => project.slug === this.slug()) ?? 0;
    return index < MAX_SHOWN ? null : Math.floor(index / MAX_SHOWN) + 1;
  });
  constructor() {
    effect(() => {
      const project = this.project();
      if (project) this.meta.updateTag({ name: 'description', content: project.summary });
    });
  }
}
