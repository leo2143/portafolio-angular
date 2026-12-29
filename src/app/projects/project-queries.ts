import { Project, ProjectImage } from './project';

/** Projects in view at once, on the home page and in the list: few enough to compare at a glance. */
export const MAX_SHOWN = 5;

export interface ProjectFilter {
  kind?: string;
  tech?: string;
}

export interface Tally {
  name: string;
  count: number;
}

export function filterProjects(projects: Project[], { kind, tech }: ProjectFilter): Project[] {
  return projects.filter(
    (project) => (!kind || project.kind === kind) && (!tech || project.stack.includes(tech)),
  );
}

/** Counts distinct values, most frequent first and alphabetical on ties. */
export function tally(values: string[]): Tally[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'));
}

export interface Page<T> {
  items: T[];
  /** From 1. */
  number: number;
  /** At least 1, even with nothing to show. */
  count: number;
}

/** One page of a list. A number that is missing or out of range gives the nearest page. */
export function paginate<T>(items: T[], wanted: number, size = MAX_SHOWN): Page<T> {
  const count = Math.max(1, Math.ceil(items.length / size));
  const number = Math.min(Math.max(Math.trunc(wanted) || 1, 1), count);
  return { items: items.slice((number - 1) * size, number * size), number, count };
}

/** Previous and next project, wrapping around at both ends. */
export function neighbours(
  projects: Project[],
  slug: string,
): { previous?: Project; next?: Project } {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1 || projects.length < 2) return {};
  const last = projects.length - 1;
  return {
    previous: projects[index === 0 ? last : index - 1],
    next: projects[index === last ? 0 : index + 1],
  };
}

/** The first screen of a project as seen on a computer, if there is one. */
export function wideScreen(project: Project): ProjectImage | undefined {
  return project.gallery?.find((image) => image.width > image.height);
}

/** Splits a list into rows of three and two, in turns, like the frames of a comic page. */
export function panelRows<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let start = 0; start < items.length; start += rows[rows.length - 1].length) {
    rows.push(items.slice(start, start + (rows.length % 2 ? 2 : 3)));
  }
  return rows;
}
