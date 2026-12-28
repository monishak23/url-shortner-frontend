# Shortly Dashboard (Angular frontend)

Angular dashboard for the Shortly URL shortener. It creates links, shows live click stats and handles rate limiting.

## Features

- Create short links with an optional custom code, with client-side validation
- Live stats per link (total clicks, top referrers) polled every 5 seconds
- Copy short URL, delete with in-UI confirmation
- Rate-limit handling: on `429` it shows a countdown from the `Retry-After` header
- Offline and "no longer exists" states, loading skeletons, dark mode, responsive layout

## Tech stack

Angular 22 (standalone components, signals, OnPush), RxJS, plain CSS.

## Run

Requires Node (LTS) and the backend running on `http://localhost:8080`.

```bash
npm install
npm start        # http://localhost:4200
```

The backend must allow `http://localhost:4200` through CORS.
## Configuration

The API address is one constant in `src/app/api.config.ts`:

```ts
export const API_BASE = 'http://localhost:8080';
```

Change it when the backend is deployed elsewhere.

## Structure

```
src/app
├── api.config.ts      API base URL
├── api.service.ts     all HTTP calls
├── models.ts          API types
├── link-store.ts      links signal, persisted to localStorage
├── link-form/         create form
├── link-list/         list and empty state
└── link-card/         one link: stats, polling, copy, delete
```


- Polling uses `timer` + `switchMap` with `takeUntilDestroyed`, so requests stop when a card is removed.
- No time-series chart, because that endpoint was not built.
