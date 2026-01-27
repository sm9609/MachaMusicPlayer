/**
 * Put separate because i assume more will be held here later
 */

import type { Album } from "./Album";
import type { Artist } from "./Artist";

export type Track = {
    name: string;
    album: Album;
    artists: Artist[];
}