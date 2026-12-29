import { Component, computed, input } from '@angular/core';
import { LinkIcon } from '../link-icon';
import { ProjectLink } from '../project';

/** Ways into a project. What can be opened and used comes first, then the source code. */
@Component({
  selector: 'app-project-links',
  imports: [LinkIcon],
  templateUrl: './project-links.html',
  styleUrl: './project-links.css',
})
export class ProjectLinks {
  readonly links = input.required<ProjectLink[]>();
  protected readonly groups = computed(() =>
    [
      this.links().filter((link) => link.type !== 'code'),
      this.links().filter((link) => link.type === 'code'),
    ].filter((group) => group.length),
  );
}
