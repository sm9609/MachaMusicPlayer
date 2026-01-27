import type { Track } from "./Track";

export type PlayerState = {
    paused: boolean;
    track_window: { current_track: Track };
};