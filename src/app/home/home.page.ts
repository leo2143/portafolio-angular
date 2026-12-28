import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModeService } from '../mode/mode.service';
import { Profile } from '../profile/profile';
import { LoadError } from '../projects/load-error';
import { Project } from '../projects/project';
import { ProjectPanels } from '../projects/project-panels';
import { MAX_SHOWN } from '../projects/project-queries';
import { ProjectWheel } from '../projects/project-wheel';
import { Hobbies } from './hobbies';
import { MangaCover } from './manga-cover';
import { StageName } from './stage-name';
import { Strengths } from './strengths';

@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    StageName,
    MangaCover,
    ProjectWheel,
    ProjectPanels,
    LoadError,
    Hobbies,
    Strengths,
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css',
})
export class HomePage {
  /** Both come from the route resolvers. */
  readonly projects = input.required<Project[] | null>();
  readonly profile = input.required<Profile>();

  protected readonly mode = inject(ModeService);
  protected readonly total = computed(() => this.projects()?.length ?? 0);
  protected readonly featured = computed(
    () =>
      this.projects()
        ?.filter((project) => project.featured)
        .slice(0, MAX_SHOWN) ?? [],
  );
  protected readonly contact = computed(() => this.profile().contact.filter(({ url }) => url));
  protected readonly photo = computed(() =>
    this.mode.casual()
      ? (this.profile().casualPhoto ?? this.profile().photo)
      : this.profile().photo,
  );
}
