# JobTrack Frontend

React 19 + Vite + React Router 7 + TanStack Query 5 + Axios + Firebase Auth + Tailwind CSS 4.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Configure `VITE_API_URL` to the Express backend URL. Firebase Web App values can be supplied through the `VITE_FIREBASE_*` variables. Existing project values are retained as fallbacks in the Firebase config for backward compatibility.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run preview` — preview production build

See the repository-level README for the route map, API contracts, compatibility notes and deployment security warning.
