import express from 'express';
import request from 'request';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

const spotify_client_id = process.env.VITE_SPOTIFY_CLIENT_ID || process.env.SPOTIFY_CLIENT_ID;
const spotify_client_secret = process.env.VITE_SPOTIFY_CLIENT_SECRET || process.env.SPOTIFY_CLIENT_SECRET;

const PORT = process.env.PORT || 5000;

let access_token = ''; // will be set after successful auth exchange

app.listen(PORT, () => {
  console.log(`Listening at http://127.0.0.1:${PORT}`);
})

var generateRandomString = function (length) {
  var text = '';
  var possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  for (var i = 0; i < length; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
};

const REDIRECT_URI = 'http://127.0.0.1:5000/callback';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://127.0.0.1:5174';

// Log config sanity at startup
if (!spotify_client_id || !spotify_client_secret) {
  console.warn('[auth] Missing Spotify credentials. Check .env. client_id present:', !!spotify_client_id, 'client_secret present:', !!spotify_client_secret);
} else {
  console.log('[auth] Spotify credentials detected. Redirect URI:', REDIRECT_URI);
}

app.get('/auth/login', (req, res) => {

  var scope = "streaming \
               user-read-email \
               user-read-private"

  var state = generateRandomString(16);

  var auth_query_parameters = new URLSearchParams({
    response_type: "code",
    client_id: spotify_client_id,
    scope: scope,
    redirect_uri: REDIRECT_URI,
    state: state
  })

  const authUrl = 'https://accounts.spotify.com/authorize/?' + auth_query_parameters.toString();
  console.log('[auth] Redirecting user to Spotify authorize URL:', authUrl);
  res.redirect(authUrl);
})

app.get('/callback', (req, res) => {

  var code = req.query.code;
  console.log('[auth] /auth/callback called. code=', code);

  var authOptions = {
    url: 'https://accounts.spotify.com/api/token',
    form: {
      code: code,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code'
    },
    headers: {
      // use the actual secret here when constructing the Basic auth header
      'Authorization': 'Basic ' + Buffer.from(spotify_client_id + ':' + spotify_client_secret).toString('base64'),
      'Content-Type' : 'application/x-www-form-urlencoded'
    },
    json: true
  };

  console.log('[auth] Exchanging code for token at', authOptions.url, 'with redirect_uri', authOptions.form.redirect_uri);

  request.post(authOptions, function(error, response, body) {
    if (!error && response.statusCode === 200) {
      access_token = body.access_token;
      // redirect to the frontend app (not backend root)
      res.redirect('http://localhost:5173');
      return;
    }
    console.log('[auth] Token exchange response. error:', error, 'statusCode:', response && response.statusCode, 'body:', body);
    res.status(500).send('Authentication failed');
  });
})

app.get('/auth/token', (req, res) => {
  console.log('[auth] /auth/token requested. returning access token present:', !!access_token);
  res.json(
     {
        access_token: access_token
     })
})
