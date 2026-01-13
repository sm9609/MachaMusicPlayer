// curl cmds for spotify API

import { useQuery } from '@tanstack/react-query'

export function useSpotifyAccessToken() {
  return useQuery({
    queryKey: ['spotifyAccessToken'],
    queryFn: async () =>
    {
        const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials&client_id=' + import.meta.env.VITE_SPOTIFY_CLIENT_ID + '&client_secret=' + import.meta.env.VITE_SPOTIFY_CLIENT_SECRET,
    });

    const data = await response.json();
    console.log('Client ID:', import.meta.env.VITE_SPOTIFY_CLIENT_ID);
    console.log('Client Secret:', import.meta.env.VITE_SPOTIFY_CLIENT_SECRET);
    console.log('Spotify Access Token:', data.access_token);
    return data.access_token;
    },
    staleTime: 10 * 100000,
  })
}
