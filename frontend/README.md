# Todo App web client

React (Vite) client for the API described in [`../openapi.yaml`](../openapi.yaml).
Requires Node.js 22.13 or later.

## Run

Start the backend first (see [`../backend/README.md`](../backend/README.md)), then:

```sh
npm install
npm run dev
```

The app is served on `http://localhost:5173`. Requests to `/api` are forwarded to
`http://localhost:4000`; set `API_PROXY_TARGET` (see `.env.example`) to change that.
The proxy exists only in the dev server, so a production host must route `/api` itself.

## Behaviour to know about

- The token is kept in memory, so reloading the page signs you out.
- Managers assign tasks by numeric user ID; the API has no user list. The signed-in
  user's ID is shown in the header.

## Check

```sh
npm test
npm run lint
npm run build
```
