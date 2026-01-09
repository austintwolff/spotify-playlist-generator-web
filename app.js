// Spotify Web API - Browser-Based Authentication
// Uses Implicit Grant Flow (no server required)

const CLIENT_ID = 'YOUR_SPOTIFY_CLIENT_ID_HERE'; // User will need to replace this
const REDIRECT_URI = window.location.origin + window.location.pathname;
const SCOPES = 'user-read-private user-read-email playlist-modify-public playlist-modify-private user-top-read';

let accessToken = null;
let tokenExpiry = null;

// DOM Elements
const loginSection = document.getElementById('loginSection');
const appSection = document.getElementById('appSection');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userName = document.getElementById('userName');
const playlistForm = document.getElementById('playlistForm');
const statusMessage = document.getElementById('statusMessage');
const results = document.getElementById('results');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check if we need to show setup instructions
    if (CLIENT_ID === 'YOUR_SPOTIFY_CLIENT_ID_HERE') {
        showSetupInstructions();
        return;
    }

    // Check for token in URL hash (returning from Spotify auth)
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const token = params.get('access_token');
    const expiresIn = params.get('expires_in');

    if (token) {
        accessToken = token;
        tokenExpiry = Date.now() + (parseInt(expiresIn) * 1000);
        window.location.hash = ''; // Clean URL
        showApp();
    } else {
        // Check for stored token
        const storedToken = sessionStorage.getItem('spotify_token');
        const storedExpiry = sessionStorage.getItem('token_expiry');

        if (storedToken && storedExpiry && Date.now() < parseInt(storedExpiry)) {
            accessToken = storedToken;
            tokenExpiry = parseInt(storedExpiry);
            showApp();
        } else {
            showLogin();
        }
    }

    // Event Listeners
    loginBtn.addEventListener('click', login);
    logoutBtn.addEventListener('click', logout);
    playlistForm.addEventListener('submit', handleSubmit);
});

function showSetupInstructions() {
    loginSection.innerHTML = `
        <h2>Setup Required</h2>
        <p style="margin-bottom: 20px;">To use this app, you need to:</p>
        <ol style="text-align: left; max-width: 500px; margin: 0 auto 30px; line-height: 1.8;">
            <li>Go to <a href="https://developer.spotify.com/dashboard" target="_blank" style="color: #1DB954;">Spotify Developer Dashboard</a></li>
            <li>Create a new app</li>
            <li>Add this URL as a Redirect URI: <code style="background: #535353; padding: 2px 8px; border-radius: 4px;">${REDIRECT_URI}</code></li>
            <li>Copy your Client ID</li>
            <li>Edit app.js and replace YOUR_SPOTIFY_CLIENT_ID_HERE with your Client ID</li>
        </ol>
        <p class="help-text">This is a one-time setup. Once configured, the app works entirely in your browser.</p>
    `;
}

function login() {
    const authUrl = `https://accounts.spotify.com/authorize?` +
        `client_id=${CLIENT_ID}&` +
        `response_type=token&` +
        `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
        `scope=${encodeURIComponent(SCOPES)}`;

    window.location.href = authUrl;
}

function logout() {
    accessToken = null;
    tokenExpiry = null;
    sessionStorage.removeItem('spotify_token');
    sessionStorage.removeItem('token_expiry');
    showLogin();
}

function showLogin() {
    loginSection.style.display = 'block';
    appSection.style.display = 'none';
}

async function showApp() {
    // Store token
    sessionStorage.setItem('spotify_token', accessToken);
    sessionStorage.setItem('token_expiry', tokenExpiry.toString());

    loginSection.style.display = 'none';
    appSection.style.display = 'block';

    // Get user info
    try {
        const response = await spotifyRequest('https://api.spotify.com/v1/me');
        userName.textContent = `Hello, ${response.display_name}!`;
    } catch (error) {
        console.error('Error fetching user info:', error);
        userName.textContent = 'Hello!';
    }
}

async function spotifyRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    if (!response.ok) {
        throw new Error(`Spotify API error: ${response.status}`);
    }

    return response.json();
}

async function handleSubmit(e) {
    e.preventDefault();

    const trackUrl = document.getElementById('trackUrl').value.trim();
    const playlistSize = parseInt(document.getElementById('playlistSize').value);
    const playlistName = document.getElementById('playlistName').value.trim();
    const energy = document.getElementById('energy').value;
    const valence = document.getElementById('valence').value;
    const shouldCreate = document.getElementById('createPlaylist').checked;

    try {
        showStatus('Analyzing seed track...', 'loading');

        // Get seed track
        let seedTrackId;
        if (trackUrl) {
            seedTrackId = extractTrackId(trackUrl);
        } else {
            // Use top track
            const topTracks = await spotifyRequest('https://api.spotify.com/v1/me/top/tracks?limit=1&time_range=short_term');
            seedTrackId = topTracks.items[0].id;
        }

        // Get seed track info
        const seedTrack = await spotifyRequest(`https://api.spotify.com/v1/tracks/${seedTrackId}`);

        showStatus('Finding similar tracks...', 'loading');

        // Build recommendation parameters
        const params = new URLSearchParams({
            seed_tracks: seedTrackId,
            limit: playlistSize
        });

        if (energy === 'low') params.append('target_energy', '0.3');
        if (energy === 'medium') params.append('target_energy', '0.6');
        if (energy === 'high') params.append('target_energy', '0.9');

        if (valence === 'sad') params.append('target_valence', '0.2');
        if (valence === 'neutral') params.append('target_valence', '0.5');
        if (valence === 'happy') params.append('target_valence', '0.8');

        // Get recommendations
        const recommendations = await spotifyRequest(
            `https://api.spotify.com/v1/recommendations?${params.toString()}`
        );

        const tracks = recommendations.tracks;

        if (shouldCreate) {
            showStatus('Creating playlist on Spotify...', 'loading');

            // Generate playlist name
            const finalName = playlistName || `Mix inspired by ${seedTrack.name}`;

            // Create playlist
            const user = await spotifyRequest('https://api.spotify.com/v1/me');
            const playlist = await spotifyRequest(
                `https://api.spotify.com/v1/users/${user.id}/playlists`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        name: finalName,
                        description: `Generated playlist based on "${seedTrack.name}" by ${seedTrack.artists[0].name}`,
                        public: true
                    })
                }
            );

            // Add tracks
            const trackUris = tracks.map(t => t.uri);
            await spotifyRequest(
                `https://api.spotify.com/v1/playlists/${playlist.id}/tracks`,
                {
                    method: 'POST',
                    body: JSON.stringify({ uris: trackUris })
                }
            );

            showStatus(`✓ Playlist "${finalName}" created successfully!`, 'success');
        } else {
            showStatus('Playlist generated!', 'success');
        }

        // Display results
        displayResults(seedTrack, tracks, shouldCreate);

    } catch (error) {
        console.error('Error:', error);
        showStatus(`Error: ${error.message}`, 'error');
    }
}

function extractTrackId(url) {
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    if (!match) throw new Error('Invalid Spotify track URL');
    return match[1];
}

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message show ' + type;
}

function displayResults(seedTrack, tracks, created) {
    const playlistInfo = document.getElementById('playlistInfo');
    const trackList = document.getElementById('trackList');

    playlistInfo.innerHTML = `
        <strong>Seed Track:</strong> ${seedTrack.name} by ${seedTrack.artists[0].name}<br>
        <strong>Tracks Found:</strong> ${tracks.length}
        ${created ? '<br><strong>Status:</strong> Playlist created on Spotify!' : ''}
    `;

    trackList.innerHTML = tracks.map((track, index) => `
        <li>
            <span class="track-number">${index + 1}</span>
            <div class="track-info">
                <div class="track-name">${track.name}</div>
                <div class="track-artist">${track.artists.map(a => a.name).join(', ')}</div>
            </div>
        </li>
    `).join('');

    results.style.display = 'block';
    results.scrollIntoView({ behavior: 'smooth' });
}
