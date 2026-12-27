# Undercover: The Imposter Game

A single-device social deduction party game built as an offline-first PWA. Pass the phone around so everyone holds to reveal their secret word, except the undercover imposter who has to bluff. After the round timer ends, vote anonymously or as a group to unmask them.

**Live site:** https://umerazmi.github.io/undercover-imposter-game/

![Undercover: The Imposter Game](docs/screenshot.png)

## Overview

- Fully offline once loaded and installable as a PWA
- Zero accounts, analytics, or tracking; all data stays in `localStorage`
- Group and anonymous voting modes with round timer and audio cues
- Built-in and custom word categories across multiple languages

## Tech Stack

React 19, TypeScript, Vite, Tailwind CSS, and `vite-plugin-pwa`.

## Development

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Contributing Words

Word lists live as JSON inside [`src/locales/<locale>/words/`](src/locales). Edit existing lists or add a new language folder mirroring `en/` and `nl-BE/`, then register it in [`src/i18n/locales.ts`](src/i18n/locales.ts).

## Deployment

Deployed automatically to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to `main`.

## License

Licensed under the [MIT License](./LICENSE).
