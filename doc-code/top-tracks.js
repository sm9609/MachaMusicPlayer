// Authorization token that must have been created previously. See : https://developer.spotify.com/documentation/web-api/concepts/authorization
// get top 5 tracks of the user
const token = 'BQA3KrdPrdUDhLQDuVHnHfY5Qkcpkin1VIH-xKhCvHXblALMAwSyJ6ZKjrlxmHY1v1VoSsea41V-R-xOVnL35FGrQpEKNkXocekAHVuslmm8Y3Cyn2PdzlKfBJGWmuhc1FzilEH5I1KG_U8D-VxUrX0_gUTRI2TwDujZyvjXHcOKxudNBq1CWMfXw6N1MyTMrlNuQ4jLQ_aQutgu1ihG7CHKxQALy_UdtoMDJyLPqLqumxi6ytRKAhdYaNCSwShsKoU8FIUY7LwEw-zvQP4-SMhBaeJIBMgLMCOhNuy09AxKtts';
async function fetchWebApi(endpoint, method, body) {
  const res = await fetch(`https://api.spotify.com/${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    method,
    body:JSON.stringify(body)
  });
  return await res.json();
}

async function getTopTracks(){
  // Endpoint reference : https://developer.spotify.com/documentation/web-api/reference/get-users-top-artists-and-tracks
  return (await fetchWebApi(
    'v1/me/top/tracks?time_range=long_term&limit=5', 'GET'
  )).items;
}

const topTracks = await getTopTracks();
console.log(
  topTracks?.map(
    ({name, artists}) =>
      `${name} by ${artists.map(artist => artist.name).join(', ')}`
  )
);

// make a playlist with the top 5 tracks
async function fetchWebApi(endpoint, method, body) {
  const res = await fetch(`https://api.spotify.com/${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    method,
    body:JSON.stringify(body)
  });
  return await res.json();
}

const tracksUri = [
  'spotify:track:2P6YMsU9jt22CXfizfudi3','spotify:track:6aJn7Cst74cj4lNIiPRgav','spotify:track:3m5PgWSClkZ44vdFmPiqpq','spotify:track:1SS0WlKhJewviwEDZ6dWj0','spotify:track:5Fhr3wqeieN5WDkAsqL1JJ'
];

async function createPlaylist(tracksUri){
  const { id: user_id } = await fetchWebApi('v1/me', 'GET')

  const playlist = await fetchWebApi(
    `v1/users/${user_id}/playlists`, 'POST', {
      "name": "My top tracks playlist",
      "description": "Playlist created by the tutorial on developer.spotify.com",
      "public": false
  })

  await fetchWebApi(
    `v1/playlists/${playlist.id}/tracks?uris=${tracksUri.join(',')}`,
    'POST'
  );

  return playlist;
}

const createdPlaylist = await createPlaylist(tracksUri);
console.log(createdPlaylist.name, createdPlaylist.id);

// listen to playlist in embed
const playlistId = '6HiLYXcfpk9xr1AgPZr26B';

<iframe
  title="Spotify Embed: Recommendation Playlist "
  src={`https://open.spotify.com/embed/playlist/6HiLYXcfpk9xr1AgPZr26B?utm_source=generator&theme=0`}
  width="100%"
  height="100%"
  style={{ minHeight: '360px' }}
  frameBorder="0"
  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
  loading="lazy"
/>