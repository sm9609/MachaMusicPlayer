/**
 * Web Playback SDK Component
 * 
 * Link to docs: 
 * https://developer.spotify.com/documentation/web-playback-sdk
 * 
 */

import { useState, useEffect, useRef } from 'react';
import Error from './Error';
import type { SpotifyPlayer } from '../types/SpotifyPlayer';
import type { PlayerState } from '../types/PlayerState';
import type { Track } from '../types/Track';
// import '../styles/PlayerControls.css';

// the css is a little broken with this new ui setup, but can be fixed
// commented out for now. Scroll to the bottom for the html

declare global {
    interface Window {
        Spotify?: any;
        onSpotifyWebPlaybackSDKReady?: () => void;
    }
}

const emptyTrack: Track = {
    name: "",
    album: { images: [{ url: "" }] },
    artists: [{ name: "" }]
};

function WebPlayback(props: { token: string | null }) {

    const [is_paused, setPaused] = useState<boolean>(false);
    const [is_active, setActive] = useState<boolean>(false);
    const playerRef = useRef<SpotifyPlayer | null>(null);
    const [current_track, setTrack] = useState<Track>(emptyTrack);
    const [volume, setVolume] = useState<number>(50);

    useEffect(() => {
        if (!props.token) return;
        
        // only append SDK script to html ( like <script> ) if it's not already present
        const sdkScriptSelector = 'script[src="https://sdk.scdn.co/spotify-player.js"]';
        const existingScript = document.querySelector(sdkScriptSelector);
        if (!existingScript && !window.Spotify) {
            const script = document.createElement("script");
            script.src = "https://sdk.scdn.co/spotify-player.js";
            script.async = true;
            document.body.appendChild(script);
        }

        window.onSpotifyWebPlaybackSDKReady = () => {
            const Spotify = window.Spotify;
            if (!Spotify) return;

            // if we've already created a player, don't create another one
            if (playerRef.current) {
                console.log('[spotify] playerRef already set, skipping new Player creation');
                return;
            }

            // create a spotify Player instance and sets it into our SpotifyPlayer instance for the interface funcs
            const sdkPlayer: SpotifyPlayer = new Spotify.Player({
                name: 'Web Playback SDK',
                getOAuthToken: (cb: (token: string) => void) => { cb(props.token as string); },
                volume: 0.5
            });

            // store player in a ref so event handlers/cleanup always use the same instance
            playerRef.current = sdkPlayer;


            // Error listeners to help debugging and avoid internal undefined state
            sdkPlayer.addListener('initialization_error', ({ message }: any) => { console.error('initialization_error', message); });
            sdkPlayer.addListener('authentication_error', ({ message }: any) => { console.error('authentication_error', message); });
            sdkPlayer.addListener('account_error', ({ message }: any) => { console.error('account_error', message); });
            sdkPlayer.addListener('playback_error', ({ message }: any) => { console.error('playback_error', message); });


            // Ready event listener
            sdkPlayer.addListener('ready', ({ device_id }: { device_id: string }) => {
                console.log('Ready with Device ID', device_id);

                // Auto-transfer playback to this SDK device using the user's token
                // like yk you can't play spotify on multiple devices? just auto switch to this one
                (async () => {
                    try {
                        // auth token
                        const token = props.token as string | null;
                        if (!token) {
                            console.warn('[auth] No token available to transfer playback');
                            return;
                        }

                        // basically requesting to spotify API to play from this device
                        // TODO: lowk a little buggy. add some timeouts and loading maybe
                        const resp = await fetch('https://api.spotify.com/v1/me/player', {
                            method: 'PUT',
                            headers: {
                                'Authorization': 'Bearer ' + token,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ device_ids: [device_id], play: true })
                        });

                        if (resp.ok) {
                            console.log('[auth] Successfully transferred playback to device', device_id);
                            setActive(true);
                        } else {
                            let errBody: any = null;
                            try { errBody = await resp.json(); } catch (e) { /* ignore */ }
                            console.error('[auth] Failed to transfer playback', resp.status, errBody);
                        }
                    } catch (err) {
                        console.error('[auth] Error transferring playback', err);
                    }
                })();
            });

            // Not Ready event listener
            sdkPlayer.addListener('not_ready', ({ device_id }: { device_id: string }) => {
                console.log('Device ID has gone offline', device_id);
            });

            // Player state changed listener
            // 1/26 - currently only holds pause/play state and curr track
            sdkPlayer.addListener('player_state_changed', (state: PlayerState | null) => {
                if (!state) return;

                setTrack(state.track_window.current_track);
                setPaused(state.paused);

                sdkPlayer.getCurrentState().then(s => {
                    setActive(Boolean(s));
                }).catch(() => setActive(false));
            });

            // above was all setup; now actually connect
            sdkPlayer.connect();
        };

        return () => {
            // cleanup
            const p = playerRef.current;
            // if player still exists, disconnect it
            if (p) {
                try { (p as any).disconnect?.(); } catch (e) { /* ignore */ }
                playerRef.current = null;
            }
            // remove from memory
            delete window.onSpotifyWebPlaybackSDKReady;
        };
    // only re-run when token changes; player state is managed via setPlayer
    }, [props.token]);

    if (!is_active) {
        return (<Error />)
    } else {
        return (
            <>
                <div className="container">
                    <div className="main-wrapper">

                        {current_track.album.images?.[0]?.url ? (
                            <img src={current_track.album.images[0].url} className="curr-album-cover" alt="" />
                        ) : null}

                        <div className="player-controls">
                            <div className="curr-track-name">{current_track.name}</div>
                            <div className="curr-track-artist">{current_track.artists?.[0]?.name || ''}</div>

                            <button type="button" className="back-btn" onClick={() => { playerRef.current?.previousTrack?.(); }} >
                                &lt;&lt;
                            </button>

                            <button type="button" className="pause-btn" onClick={() => { playerRef.current?.togglePlay?.(); }} >
                                {is_paused ? "PLAY" : "PAUSE"}
                            </button>

                            <button type="button" className="next-btn" onClick={() => { playerRef.current?.nextTrack?.(); }} >
                                &gt;&gt;
                            </button>
                        </div>
                        <input type="range" min="0" max="100" className="volume-slider" value={volume} onChange={async (e) => {
                            const volume = Number(e.target.value);
                            setVolume(volume);
                            await playerRef.current?.setVolume(volume / 100);
                        }} />
                    </div>
                </div>
            </>
        );
    }
}

export default WebPlayback;