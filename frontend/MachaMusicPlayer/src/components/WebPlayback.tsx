import { useState, useEffect, useRef } from 'react';

// Minimal local types to satisfy TypeScript for the Spotify Web Playback SDK usage
type SimpleArtist = { name: string };
type SimpleAlbum = { images: { url: string }[] };

type Track = {
    name: string;
    album: SimpleAlbum;
    artists: SimpleArtist[];
};

type PlayerState = {
    paused: boolean;
    track_window: { current_track: Track };
};

interface SpotifyPlayer {
    addListener: (event: string, callback: (...args: any[]) => void) => void;
    connect: () => Promise<boolean> | boolean;
    getCurrentState: () => Promise<PlayerState | null>;
    previousTrack: () => Promise<void> | void;
    nextTrack: () => Promise<void> | void;
    togglePlay: () => Promise<void> | void;
}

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

    useEffect(() => {
        if (!props.token) return;

        // only append SDK script if it's not already present
        if (!window.Spotify) {
            const script = document.createElement("script");
            script.src = "https://sdk.scdn.co/spotify-player.js";
            script.async = true;
            document.body.appendChild(script);
        }

        window.onSpotifyWebPlaybackSDKReady = () => {
            const Spotify = window.Spotify;
            if (!Spotify) return;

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

            sdkPlayer.addListener('ready', ({ device_id }: { device_id: string }) => {
                console.log('Ready with Device ID', device_id);

                // Auto-transfer playback to this SDK device using the user's token
                (async () => {
                    try {
                        const token = props.token as string | null;
                        if (!token) {
                            console.warn('[auth] No token available to transfer playback');
                            return;
                        }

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

            sdkPlayer.addListener('not_ready', ({ device_id }: { device_id: string }) => {
                console.log('Device ID has gone offline', device_id);
            });

            sdkPlayer.addListener('player_state_changed', (state: PlayerState | null) => {
                if (!state) return;

                setTrack(state.track_window.current_track);
                setPaused(state.paused);

                sdkPlayer.getCurrentState().then(s => {
                    setActive(Boolean(s));
                }).catch(() => setActive(false));
            });

            sdkPlayer.connect();
        };

        return () => {
            // cleanup
            const p = playerRef.current;
            if (p) {
                try { (p as any).disconnect?.(); } catch (e) { /* ignore */ }
                playerRef.current = null;
            }
            delete window.onSpotifyWebPlaybackSDKReady;
        };
    // only re-run when token changes; player state is managed via setPlayer
    }, [props.token]);

    if (!is_active) {
        return (
            <>
                <div className="container">
                    <div className="main-wrapper">
                        <b> Instance not active. Transfer your playback using your Spotify app </b>
                    </div>
                </div>
            </>)
    } else {
        return (
            <>
                <div className="container">
                    <div className="main-wrapper">

                        <img src={current_track.album.images?.[0]?.url || ''} className="now-playing__cover" alt="" />

                        <div className="now-playing__side">
                            <div className="now-playing__name">{current_track.name}</div>
                            <div className="now-playing__artist">{current_track.artists?.[0]?.name || ''}</div>

                            <button className="btn-spotify" onClick={() => { playerRef.current?.previousTrack?.(); }} >
                                &lt;&lt;
                            </button>

                            <button className="btn-spotify" onClick={() => { playerRef.current?.togglePlay?.(); }} >
                                {is_paused ? "PLAY" : "PAUSE"}
                            </button>

                            <button className="btn-spotify" onClick={() => { playerRef.current?.nextTrack?.(); }} >
                                &gt;&gt;
                            </button>
                        </div>
                    </div>
                </div>
            </>
        );
    }
}

export default WebPlayback;