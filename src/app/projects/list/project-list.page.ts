import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ModeService } from '../../mode/mode.service';
import { LoadError } from '../load-error';
import { Project } from '../project';
import { ProjectPoster } from '../project-poster';
import { filterProjects, MAX_SHOWN, paginate, tally } from '../project-queries';
import { projectInk } from '../readable-ink';

@Component({
  selector: 'app-project-list-page',
  imports: [RouterLink, ProjectPoster, LoadError],
  templateUrl: './project-list.page.html',
  styleUrl: './project-list.page.css',
})
export class ProjectListPage {
  /** From the route resolver. */
  readonly projects = input.required<Project[] | null>();
  /** From the query string, so a filtered list can be shared. */
  readonly tipo = input<string>();
  readonly tecnologia = input<string>();
  readonly pagina = input<string>();

  private readonly router = inject(Router);
  protected readonly mode = inject(ModeService);
  protected readonly ink = projectInk;

  private readonly all = computed(() => this.projects() ?? []);
  protected readonly kinds = computed(() => tally(this.all().map((project) => project.kind)));
  protected readonly technologies = computed(() =>
    tally(this.all().flatMap((project) => project.stack)).sort((a, b) =>
      a.name.localeCompare(b.name, 'es'),
    ),
  );
  protected readonly matching = computed(() =>
    filterProjects(this.all(), { kind: this.tipo(), tech: this.tecnologia() }),
  );
  protected readonly page = computed(() => paginate(this.matching(), Number(this.pagina())));
  protected readonly visible = computed(() => this.page().items);
  protected readonly pages = computed(() =>
    Array.from({ length: this.page().count }, (_, index) => index + 1),
  );
  /** What is in view, in words. */
  protected readonly range = computed(() => {
    const total = this.matching().length;
    if (total <= MAX_SHOWN) return total === 1 ? '1 proyecto' : `${total} proyectos`;
    const first = (this.page().number - 1) * MAX_SHOWN + 1;
    const last = first + this.visible().length - 1;
    return first === last ? `${first} de ${total}` : `${first} a ${last} de ${total} proyectos`;
  });
  protected readonly total = computed(() => this.all().length);

  /** Slug of the last row pointed at or focused. */
  protected readonly pointed = signal<string | undefined>(undefined);
  protected readonly shown = computed(
    () => this.visible().find((project) => project.slug === this.pointed()) ?? this.visible().at(0),
  );

  protected filterByTechnology(tecnologia: string): void {
    this.router.navigate([], {
      queryParams: { tecnologia: tecnologia || null, pagina: null },
      queryParamsHandling: 'merge',
    });
  }
}
