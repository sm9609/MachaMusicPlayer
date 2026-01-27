import { useQuery } from '@tanstack/react-query'

/**
 * Tanstack query
 * 
 * This function basically gets the access token from spotify using a query, meaning it will only
 * fetch from the API for it after the staletime has gone by. so instead of sneidng out a fetch every second,
 * it'll only do it by the staletime interval and save the information in cache until then.
 * 
 * @returns A React Query hook that fetches a Spotify access token using client credentials flow.
 */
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
    staleTime: 10 * 100000, // set to 10 minutes, idk it just fetched every 2 seconds and annoyed me can change later
  })
}
