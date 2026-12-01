# PARTYMODE

**Your Music. Your Mix. Your Control.**

PARTYMODE is a clean personal dual-deck DJ mixing application built with Next.js, TypeScript, and the Web Audio API.

## Features

- **Welcome Screen**: Clean launch view with direct **START DJ** entry.
- **Permanent Music Folder Import**: Recursively imports MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, WEBM, and AIFF files from a selected folder into persistent server-managed storage (`storage/library/`) with metadata/artwork extraction, SHA-256 duplicate skipping, corrupted-file rejection, and real import progress.
- **Dual 3D Jog Wheel Decks (Deck A & Deck B)**: Independent hardware-inspired decks with playback-synchronized platter rotation, circular progress rings, seek sliders, Play/Pause, Cue/Restart, Stop, and Eject controls.
- **Central 2-Channel Mixer**: Vertical channel volume faders (`CH A` / `CH B`), Master Volume, and a smooth equal-power horizontal crossfader (`GainNode`).
- **Track Browser**: Drag-and-drop onto either deck or click-to-load, live search, sorting (`Recent` / `A–Z`), and confirmed track deletion.

## Screenshots

### Welcome Screen
![PARTYMODE Welcome Screen](docs/screenshots/welcome.png)

### 3D DJ Hardware Console
![PARTYMODE 3D DJ Hardware Console](docs/screenshots/dj-console.png)

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Tests

```bash
npm test
npm run build
npm run start
```
