# Electron CRM (Vue 3)

Desktop CRM starter built with Electron + Vue 3 + Vite + Vue Router.

Implemented baseline flow:
- Login page
- Redirect to CRM page after login
- API config and request bridge

## Stack

- Electron
- Vue 3
- Vue Router 4
- Vite 7
- electron-reloader

## Requirements

- Node.js 22+
- npm 10+

## Install

```bash
npm install
```

## Development (Important)

Use this command:

```bash
npm run start
```

`start` maps to `dev` in this project and launches both:
- Vite dev server at `http://localhost:5190`
- Electron app process

You can also run:

```bash
npm run dev
```

## Hot Reload

- Renderer (Vue): Vite HMR
- Main process (Electron): `electron-reloader`

So both UI changes and main-process changes reload automatically in development.

## Build and Run

Build renderer:

```bash
npm run build
```

Output folder:
- `dist/renderer`

Run production mode (requires built renderer):

```bash
npm run start:prod
```

## Backend API Config

File:
- `src/renderer/services/config.js`

Key fields:
- `apiBaseUrl`: backend base URL
- `endpoints.login`: login endpoint
- `useMockAuth`:
  - `true`: local mock login
  - `false`: call real backend login API

## Login Flow

1. Open `/login`
2. Submit username and password
3. Save token to localStorage on success
4. Redirect to `/crm`
5. Route guard sends unauthenticated users back to `/login`

## Request Flow

Requests are proxied through Electron main process:

`Vue Renderer -> preload.js -> ipcMain(api:request) -> Backend API`

## Project Structure

```text
.
- main.js
- preload.js
- index.html
- vite.config.mjs
- package.json
- src/renderer
  - main.js
  - App.vue
  - styles.css
  - router/index.js
  - services/api.js
  - services/config.js
  - views/LoginView.vue
  - views/CrmView.vue
```

## Troubleshooting

If renderer does not load:

```bash
npm run start
```

Or build first, then run production mode:

```bash
npm run build
npm run start:prod
```

If port `5190` is occupied, update both:
- `package.json` scripts: `dev:renderer`, `dev:electron`
- `main.js`: `DEV_SERVER_URL`
