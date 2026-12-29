import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../project';
import { projectInk } from '../readable-ink';
import { ProjectCut } from './project-cut';

/** The list in informal mode: a manga strip per project, whose cover is cut open to show the site. */
@Component({
  selector: 'app-project-strips',
  imports: [RouterLink, ProjectCut],
  template: `
    <ul class="wrap">
      @for (project of projects(); track project.slug) {
        <li [style.--case]="project.color" [style.--case-ink]="ink(project)">
          <div class="panel words">
            <div class="art"></div>
            <h2>
              <a [routerLink]="['/proyectos', project.slug]">{{ project.title }}</a>
            </h2>
            <p>{{ project.casualSummary || project.summary }}</p>
          </div>
          <div class="panel picture">
            <div class="art">
              <app-project-cut
                [project]="project"
                [lazy]="$index > 1"
                [style.view-transition-name]="'cover-' + project.slug"
              />
            </div>
          </div>
        </li>
      }
    </ul>
  `,
  styleUrl: './project-strips.css',
})
export class ProjectStrips {
  readonly projects = input.required<Project[]>();

  protected readonly ink = projectInk;
}
