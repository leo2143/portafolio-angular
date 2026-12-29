/**
 * Contract between the portfolio and whatever serves the projects.
 * Today that is `public/data/projects.json`; a backend only has to return
 * the same shape. Optional fields may be omitted: the UI hides what is missing.
 */
export interface Project {
  /** Unique, URL-safe. Becomes `/proyectos/<slug>`. */
  slug: string;
  title: string;
  /** One sentence for lists and page metadata. */
  summary: string;
  /** Alternative sentence shown in informal mode. */
  casualSummary?: string;
  kind: string;
  /** Hex colour of the case. Text colour is derived from it unless `ink` says otherwise. */
  color: string;
  /** Hex colour of the text on `color`, for brands with a palette of their own. */
  ink?: string;
  year?: number;
  status?: string;
  /** Shown on the home page. */
  featured?: boolean;
  /** Franchise or universe the project is about, if any. */
  theme?: string;
  stack: string[];
  links: ProjectLink[];
  cover?: ProjectCover;
  gallery?: ProjectImage[];
  /** The site from top to bottom. Professional mode scrolls it inside a window. */
  page?: ProjectPage;
  sections: ProjectSection[];
}

export interface ProjectLink {
  /** Picks the icon. `site` links open the project itself and are filled; the rest are outlined. */
  type: 'site' | 'code' | 'design' | 'docs';
  label: string;
  url: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectPage extends ProjectImage {
  /** Address the capture was taken from. */
  url: string;
}

export interface ProjectCover extends ProjectImage {
  /** Flat colour behind a logo. The cover is then shown whole instead of cropped to its box. */
  background?: string;
}

export interface ProjectSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}
