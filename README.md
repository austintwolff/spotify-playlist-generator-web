# Spotify Playlist Generator (Web Version)

A browser-based Spotify playlist generator that runs entirely client-side. No server required!

## Features

- Browser-based authentication (no server needed)
- Create playlists based on any Spotify track
- Customize energy level and mood
- Works entirely in your browser
- Privacy-focused (no data stored)

## One-Time Setup

1. **Get Spotify API Credentials:**
   - Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   - Log in with your Spotify account
   - Click "Create App"
   - Fill in:
     - App name: "My Playlist Generator" (or any name)
     - App description: "Personal playlist generator"
     - Redirect URI: The URL where you'll host this (e.g., `https://austintwolff.github.io/spotify-playlist-generator-web/`)
   - Check the boxes and click "Save"
   - Copy your **Client ID**

2. **Configure the App:**
   - Open `app.js`
   - Find line 5: `const CLIENT_ID = 'YOUR_SPOTIFY_CLIENT_ID_HERE';`
   - Replace `YOUR_SPOTIFY_CLIENT_ID_HERE` with your actual Client ID
   - Save the file

3. **Deploy to GitHub Pages:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/spotify-playlist-generator-web.git
   git push -u origin main
   ```

   Then enable GitHub Pages in your repo settings (Settings → Pages → Source: main branch)

4. **Update Redirect URI:**
   - Go back to your Spotify app settings
   - Add your GitHub Pages URL as a Redirect URI
   - Example: `https://austintwolff.github.io/spotify-playlist-generator-web/`
   - Click "Save"

## Usage

1. Open the app URL in your browser
2. Click "Connect with Spotify"
3. Authorize the app
4. Enter a Spotify track URL or leave empty to use your top track
5. Customize settings
6. Click "Generate Playlist"

## How It Works

- Uses Spotify's Implicit Grant Flow (designed for browser apps)
- All API calls go directly from your browser to Spotify
- No backend server needed
- Access token stored in browser session (cleared on logout)

## Privacy

- No server-side code
- No data stored anywhere
- Access tokens expire after 1 hour
- All processing happens in your browser

## Limitations

Compared to the full Python version:
- No AI-generated artwork (requires OpenAI API)
- No Camelot Wheel harmonic mixing (requires audio analysis)
- Uses Spotify's recommendation algorithm instead

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Safari: ✅ Full support
- Firefox: ✅ Full support

## Troubleshooting

### "Invalid Client" Error
- Make sure you added the correct Redirect URI in Spotify Dashboard
- The URI must match exactly (including https:// and trailing slash)

### Token Expired
- Tokens expire after 1 hour
- Simply log out and log back in

### Recommendations Not Working
- Make sure your Spotify account has listening history
- Try a different seed track

## Author

Austin Wolff
- Portfolio: [austintwolff.github.io/portfolio-website](https://austintwolff.github.io/portfolio-website/)
- GitHub: [@austintwolff](https://github.com/austintwolff)
