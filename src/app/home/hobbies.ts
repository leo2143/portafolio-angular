import { Component, input } from '@angular/core';
import { Profile } from '../profile/profile';
import { Favourites } from './favourites';
import { Playlists } from './playlists';

/** Informal mode only: what Leo does away from the keyboard. */
@Component({
  selector: 'app-hobbies',
  imports: [Favourites, Playlists],
  templateUrl: './hobbies.html',
  styleUrl: './hobbies.css',
})
export class Hobbies {
  readonly profile = input.required<Profile>();
}
