import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../project';
import { ProjectScreen } from '../project-screen';

/** The list in professional mode: large screens that turn to face the visitor as they come up. */
@Component({
  selector: 'app-project-gallery',
  imports: [RouterLink, ProjectScreen],
  template: `
    <ul class="wrap">
      @for (project of projects(); track project.slug) {
        <li [style.--case]="project.color">
          <app-project-screen [project]="project" [lazy]="$index > 0" />
          <div>
            <h2>
              <a [routerLink]="['/proyectos', project.slug]">{{ project.title }}</a>
            </h2>
            <p>{{ project.summary }}</p>
            <p class="kind">{{ project.kind }}{{ project.year ? ', ' + project.year : '' }}</p>
          </div>
        </li>
      }
    </ul>
  `,
  styleUrl: './project-gallery.css',
})
export class ProjectGallery {
  readonly projects = input.required<Project[]>();
}
