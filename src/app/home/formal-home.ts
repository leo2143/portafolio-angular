import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LitText } from '../layout/lit-text';
import { ContactChannel, Profile } from '../profile/profile';
import { LoadError } from '../projects/load-error';
import { Project } from '../projects/project';
import { ProjectWall } from '../projects/project-wall';

/** The home page in professional mode. */
@Component({
  selector: 'app-formal-home',
  imports: [NgTemplateOutlet, RouterLink, LitText, LoadError, ProjectWall],
  templateUrl: './formal-home.html',
  styleUrl: './formal-home.css',
})
export class FormalHome {
  readonly profile = input.required<Profile>();
  readonly featured = input.required<Project[]>();
  /** How many projects there are in all. */
  readonly total = input.required<number>();
  /** The projects could not be loaded. */
  readonly failed = input.required<boolean>();
  readonly contact = input.required<ContactChannel[]>();
}
