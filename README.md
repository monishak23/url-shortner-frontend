# Shortly Dashboard (Angular frontend)

Angular dashboard for the Shortly URL shortener. It creates links, shows live click stats and handles rate limiting.

## Backend repo link

[Backend Rep](https://github.com/monishak23/URL-Shortner)

## Screenshots

<img width="1901" height="910" alt="{67D6F1C0-A207-4795-84F3-A0B02746B288}" src="https://github.com/user-attachments/assets/1cfe84b9-7023-4884-b0f8-c19925eb17cc" />

<img width="857" height="495" alt="{7B88328E-569A-4E19-AF54-13A0EB85D81A}" src="https://github.com/user-attachments/assets/59f4c63b-ff7d-4122-a45c-a6186754c196" />

<img width="1044" height="611" alt="{2B856274-7489-479D-BDB5-4471E455E13E}" src="https://github.com/user-attachments/assets/b516121d-62ef-4563-b75c-d08d1da83d6f" />

<img width="1090" height="556" alt="{7B934415-7A92-4238-8584-C4E0A30C562D}" src="https://github.com/user-attachments/assets/d1fd43f1-945f-48f9-aff7-73a48cc0b0c7" />

<img width="1069" height="562" alt="{1C481BE1-1227-4A35-930B-94A7553C6575}" src="https://github.com/user-attachments/assets/552b9dec-f299-4350-99aa-1ffbfab6f3bc" />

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



