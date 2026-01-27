import type { PlayerState } from "./PlayerState";

export interface SpotifyPlayer {
    addListener: (event: string, callback: (...args: any[]) => void) => void;
    removeListener: (event: string, callback: (...args: any[]) => void) => void;
    connect: () => Promise<boolean> | boolean;
    disconnect: () => Promise<void> | void;
    getCurrentState: () => Promise<PlayerState | null>;
    previousTrack: () => Promise<void> | void;
    nextTrack: () => Promise<void> | void;
    togglePlay: () => Promise<void> | void;
    getVolume: () => Promise<number>;
    setVolume: (volume: number) => Promise<void> | void;
    // seek to position in track in ms
    seek: (position_ms: number) => Promise<void> | void;
    // will prob eventually add more functions like volume control etc.
}