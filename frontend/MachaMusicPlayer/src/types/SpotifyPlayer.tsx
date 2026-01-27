import type { PlayerState } from "./PlayerState";

export interface SpotifyPlayer {
    addListener: (event: string, callback: (...args: any[]) => void) => void;
    connect: () => Promise<boolean> | boolean;
    getCurrentState: () => Promise<PlayerState | null>;
    previousTrack: () => Promise<void> | void;
    nextTrack: () => Promise<void> | void;
    togglePlay: () => Promise<void> | void;
    // will prob eventually add more functions like volume control etc.
}