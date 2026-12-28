# AetherPlay — Aesthetic Offline & Online Multiplayer Game Hub

Ultra-aesthetic, offline-first PWA gaming platform built with **React.js (Vite)**, **Tailwind CSS**, **Framer Motion**, **vite-plugin-pwa**, **chess.js**, and **Supabase Realtime**.

## Features
- **Dynamic Day/Night Glassmorphism UI**: Auto-detects local time (6 AM–6 PM Day / 6 PM–6 AM Night) with a manual Sun/Moon toggle.
- **100% Offline-Capable PWA**: Installs cleanly and runs without internet via `vite-plugin-pwa` service worker & asset precaching.
- **3 Play Modes**:
  1. **Play Online (Multiplayer)**: 6-char room code & shareable invite link (`/?room=XXXXXX`) powered by Supabase Realtime (`rooms`, `room_players`, `game_states`).
  2. **Play Offline (Pass & Play)**: Same-device multiplayer with a full-screen privacy shield between Uno turns.
  3. **Play with Robot (AI)**: Smart offline AI opponents for all 3 games.
- **3 Complete Games**:
  - **Neon Uno** (Max 4P): Full rules, Wild/+4 color picker, mandatory `UNO!` button, turn timer, AI bot fill-in.
  - **Aether Chess** (Max 2P): Full legal move validation via `chess.js`, soft-wood board, move highlights, captured pieces tray, pawn promotion, AI mode.
  - **Brain Memory Dice** (Max 2P): 3D-styled 4x4 symbol grid with memorize countdown, multiplier die, combo streaks, and AI opponent.
- **Chill Background Music Player**: Floating Settings/Audio widget everywhere, customizable `src/data/playlist.js`, persisted in `localStorage`.

## Setup

### 1. Local Development
```bash
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (optional for offline mode)
npm run dev
```

### 2. Supabase Backend
Paste and run `supabase_schema.sql` in your **Supabase SQL Editor**. It creates `rooms`, `room_players`, `game_states`, indexes, RLS policies, and enables Supabase Realtime.

### 3. Deploy to Vercel
Add these two Environment Variables in your Vercel project settings:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

`vercel.json` is included for SPA routing so invite links (`/?room=XXXXXX`) never 404.
