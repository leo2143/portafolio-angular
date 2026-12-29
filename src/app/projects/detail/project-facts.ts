import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModeService } from '../../mode/mode.service';
import { Project } from '../project';

/** What kind of project it is, when it was made and with which technologies. */
@Component({
  selector: 'app-project-facts',
  imports: [RouterLink],
  templateUrl: './project-facts.html',
  styleUrl: './project-facts.css',
})
export class ProjectFacts {
  readonly project = input.required<Project>();
  protected readonly mode = inject(ModeService);
}
