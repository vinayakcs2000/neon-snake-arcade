# 🐍 Neon Snake Arcade

A responsive neon-themed Snake game built with vanilla JavaScript, Canvas and Vite. It is designed for static hosting on GitHub Pages.

## Features

- Single-player mode
- Local two-player mode on one keyboard/device
- Keyboard and mobile touch controls
- Score, best score and locally saved leaderboard
- Increasing levels and speed
- Three snake skins
- Special food and temporary power-ups
- Synthesized sound effects (no external audio files required)
- Responsive neon arcade interface
- GitHub Actions deployment workflow

> Online multiplayer and a globally shared leaderboard are not included in this static release. They require an external realtime server/database or hosted service.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Git

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally http://localhost:5173.

## Production test

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Create a GitHub repository named `neon-snake-arcade`.
2. Update `base` in `vite.config.js` to `'/neon-snake-arcade/'`. If your repository has a different name, use `'/YOUR-REPOSITORY-NAME/'`.
3. Push the project to the `main` branch.
4. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the source.
5. The workflow in `.github/workflows/deploy.yml` builds and deploys the site automatically.

Your URL will be:

`https://YOUR-USERNAME.github.io/neon-snake-arcade/`

## Controls

### Player 1 / Single player
- Arrow keys or WASD
- Space: pause/resume
- Enter: start/restart

### Player 2 (local multiplayer)
- I: up
- K: down
- J: left
- L: right

### Mobile
Use the on-screen directional pad. In two-player mode, both players can use their assigned keyboard controls; touch controls operate Player 1.

## Data and privacy

Scores, preferences and leaderboard entries are stored in this browser using `localStorage`. They are not synchronized between devices and can be cleared by the browser.

## License

MIT
