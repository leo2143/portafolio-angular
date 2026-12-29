import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../project';
import { ProjectFacts } from './project-facts';
import { ProjectLinks } from './project-links';

/** Informal reading of a project: one page of a manga. */
@Component({
  selector: 'app-project-manga',
  imports: [RouterLink, ProjectFacts, ProjectLinks],
  templateUrl: './project-manga.html',
  styleUrl: './project-manga.css',
})
export class ProjectManga {
  readonly project = input.required<Project>();
  /** Page of the full list that holds this project. */
  readonly listPage = input.required<number | null>();

  /** The first wide screen and the first phone one stand by the text; the rest go in the gallery. */
  protected readonly screens = computed(() => {
    const gallery = this.project().gallery ?? [];
    const stage = [
      gallery.find((image) => image.width > image.height),
      gallery.find((image) => image.width <= image.height),
    ].filter((image) => image !== undefined);
    return { stage, rest: gallery.filter((image) => !stage.includes(image)) };
  });
}
