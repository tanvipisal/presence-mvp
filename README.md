# Presence MVP v2

A premium WebRTC video calling app with an immersive "Presence Mode" that uses MediaPipe selfie segmentation to composite the caller into the receiver's video feed — background removed, person preserved.

---

## Features

**Caller experience**
- Premium dark UI with Cormorant Garamond serif wordmark
- Lobby: create room or join by code; shareable link
- Right sidebar (280px): connection status, role badge, state chip, activity log
- Call screen: remote video full-screen, self PiP bottom-right, live timer
- **Presence Mode**: controls fade on idle; receiver's camera fills screen edge-to-edge; caller appears composited via MediaPipe selfie segmentation (background removed); floating exit pill

**Receiver experience**
- No sidebar — clean, simple UI
- Basic controls: mute, camera toggle, flip camera, end call
- Full-screen call view
- No presence button or segmentation overhead

---

## Tech Stack

- **Signaling**: Node.js + Express + Socket.io
- **Video**: WebRTC peer-to-peer (Google STUN)
- **Segmentation**: MediaPipe SelfieSegmentation (CDN)
- **Fonts**: Cormorant Garamond + Geist (Google Fonts)

---

## Local Setup

```bash
npm install
npm start
# open http://localhost:3000
```

For development with auto-reload:
```bash
npm run dev
```

---

## Usage

1. Person A opens the app → clicks **Create a room**
2. Share the room code or link with Person B
3. Person B joins → call connects automatically
4. Caller can click **Enter presence mode** to activate segmentation

---

## Deploy to Heroku / Render / Railway

The `Procfile` is included:
```
web: node server.js
```

Set `PORT` environment variable if needed (defaults to 3000).

---

## Architecture

```
server.js              — Signaling only (no media traffic)
public/index.html      — Single-file client (WebRTC + UI + MediaPipe)
```

Rooms are capped at 2 people. First to join = caller, second = receiver. All video/audio travels peer-to-peer; the server only relays SDP offers/answers and ICE candidates.

---

## Notes

- Presence Mode requires camera access and works best in Chrome/Edge
- HTTPS required for camera access in production (Heroku/Render provide this automatically)
- MediaPipe model loads from jsDelivr CDN on first presence mode activation
