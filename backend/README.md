# Todo App API

Express API with JWT auth and an in-memory SQLite database. The contract is in
[`../openapi.yaml`](../openapi.yaml). Requires Node.js 22.9 or later.

## Run

```sh
npm install
cp .env.example .env   # then set JWT_SECRET and SEED_PASSWORD
npm run dev            # or: npm start
```

The API listens on `http://localhost:4000/api` unless `PORT` is set.

Two users are seeded on startup, both with the password from `SEED_PASSWORD`:

| Email                  | Role     |
| ---------------------- | -------- |
| `employee@example.com` | EMPLOYEE |
| `manager@example.com`  | MANAGER  |

Data is held in memory and is lost on restart. "Today", used for due date checks, is the UTC date.

## Check

```sh
npm test
npm run lint
```
