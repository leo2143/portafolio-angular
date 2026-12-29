import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LitText } from '../../layout/lit-text';
import { Project } from '../project';
import { wideScreen } from '../project-queries';
import { ProjectFacts } from './project-facts';
import { ProjectLinks } from './project-links';

/** Professional reading of a project: a case study that opens and moves with the scroll. */
@Component({
  selector: 'app-project-case',
  imports: [RouterLink, LitText, ProjectFacts, ProjectLinks],
  templateUrl: './project-case.html',
  styleUrl: './project-case.css',
})
export class ProjectCase {
  readonly project = input.required<Project>();
  /** Page of the full list that holds this project. */
  readonly listPage = input.required<number | null>();

  private readonly firstWide = computed(() => wideScreen(this.project()));
  /** What the window shows: the whole site, else its first wide screen, else the cover. */
  protected readonly view = computed(
    () => this.project().page ?? this.firstWide() ?? this.project().cover,
  );
  protected readonly address = computed(() => {
    const { page, links } = this.project();
    const url = page?.url ?? (this.firstWide() && links.find((link) => link.type === 'site')?.url);
    return url ? new URL(url).hostname : null;
  });
  /** The window already shows the first wide screen, so the reel goes on from there. */
  protected readonly reel = computed(() =>
    (this.project().gallery ?? []).filter((image) => image !== this.firstWide()),
  );
  /** Widths of the reel added up, as a multiple of its height. */
  protected readonly reelRatio = computed(() =>
    this.reel().reduce((sum, image) => sum + image.width / image.height, 0),
  );
  protected readonly phonesOnly = computed(() =>
    this.reel().every((image) => image.height > image.width),
  );
  /** The first paragraph, set large. */
  protected readonly statement = computed(() => this.project().sections[0]?.paragraphs?.[0]);
  /** Everything the statement has not said yet. */
  protected readonly chapters = computed(() => {
    const [first, ...others] = this.project().sections;
    if (!this.statement()) return this.project().sections;
    const left = { ...first, paragraphs: first.paragraphs!.slice(1) };
    return left.paragraphs.length || left.items?.length ? [left, ...others] : others;
  });

  /** The introduction fades as the window opens. A keyboard that returns to it brings it back. */
  protected showIntro(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    if (target.matches(':focus-visible')) target.ownerDocument.defaultView?.scrollTo({ top: 0 });
  }
}
