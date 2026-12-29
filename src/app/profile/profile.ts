import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { ProjectImage } from '../projects/project';

/**
 * Everything the site says about its owner. Lives in `public/data/profile.json`.
 * `null` marks something still to be provided; the site leaves it out.
 */
export interface Profile {
  name: string;
  shortName: string;
  photo: ProjectImage | null;
  casualPhoto: ProjectImage | null;
  about: string[];
  casualAbout: { day: string; night: string; likes: string };
  experience: { role: string; place: string; period: string; text: string }[];
  studies: { title: string; place: string; period: string }[];
  courses: { title: string; place: string }[];
  /** The few technologies to be known for, a short row per area. */
  strengths: TechnologyArea[];
  contact: ContactChannel[];
  channel: CallToAction & { name: string };
  /** `playlists` are Spotify playlist links; each one gets a player on the page. */
  music: CallToAction & { playlists: Playlist[] };
  sport: { text: string };
  favourites: FavouriteGroup[];
}

export interface TechnologyArea {
  area: string;
  technologies: string[];
}

export interface ContactChannel {
  label: string;
  text: string | null;
  url: string | null;
}

export interface CallToAction {
  text: string;
  label: string;
  url: string | null;
}

export interface Playlist {
  name: string;
  url: string;
}

export interface FavouriteGroup {
  group: string;
  titles: FavouriteTitle[];
}

export interface FavouriteTitle {
  name: string;
  /** A wide picture and a poster, in that order. */
  images?: ProjectImage[];
  /** YouTube link, shown instead of the images. */
  video?: string;
  /** Where the pictures come from. */
  credit: { text: string; url: string };
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly profile$ = this.http.get<Profile>('/data/profile.json').pipe(shareReplay(1));

  get(): Observable<Profile> {
    return this.profile$;
  }
}
