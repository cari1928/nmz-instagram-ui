# instagram-ui

React + TypeScript front end for the instagram project. Plain CSS and `react-router` only; it is not part of the Maven build.

## Versions
- Node 24 (LTS), set in `.nvmrc` and `engines` in `package.json`; npm 10
- React 19.3.1, react-router 8.5.3
- Vite 8.4.1, TypeScript 7.0.2, Oxlint 1.96.0 (from the Vite template)

## Commands
Run them from this folder.

```
npm install     # install dependencies
npm run dev     # dev server at http://localhost:5173 (fails if the port is taken)
npm run build   # type check and production build into dist/
npm run lint    # lint
```

Port 5173 is shared configuration: the bucket CORS rule (ticket-3-1) and the backend CORS config (ticket-7-2) allow that origin. If it changes, change all three.

## Talking to the backend
The dev server proxies `/v1` to `http://localhost:8080`, so the code uses relative paths such as `/v1/users/me` and the browser makes same-origin calls. Start the backend first (see `instagram-service`). The JWT is kept in `localStorage` under `instagram.token`.

## Layout
`src/pages` has one placeholder page per route, `src/components` the layout and nav bar, `src/styles/index.css` the only stylesheet. `src/api` holds the fetch client, `ApiError` and the response types; `src/auth` holds the auth state and the route guards.
