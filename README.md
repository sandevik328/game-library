# Game Library

A personal video game library. Create an account, add the games you own, track your progress, rate them and see statistics about your collection.

This is a Full Stack Web Development course project (John Bryce). The code is intentionally kept simple and easy to read.

![Dashboard](screenshots/dashboard.png)

## Features

- Sign up, log in and log out (JWT authentication)
- Every user sees only their own games
- Add, edit and delete games
- Game fields: title, cover image link, genre, platform, release year
- Status: **Playing**, **Completed**, **Planned**, **Dropped**
- Optional rating from 1 to 10
- Search by title
- Filter by genre, platform and status
- Sort by date added, title, rating or release year
- Dashboard with statistics: total games, completion rate, average rating, favorite genre, games by status, top genres, top platforms, top rated and recently added games
- Game covers from any image link. If a link is broken, a colored placeholder is shown
- Dark gaming design that works on desktop, tablet and phone
- Data validation (browser and server) and clear error messages

## Technologies

| Part | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Bootstrap 5, React Router |
| Backend | Node.js, Express |
| Database | MongoDB (official `mongodb` driver, no Mongoose) |
| Security | JWT (`jsonwebtoken`), password hashing with `bcrypt` |

## Project structure

```
game-library/
├── client/                 React app (Vite + TypeScript)
│   └── src/
│       ├── api/            fetch helper and API functions
│       ├── components/     Navbar, GameCard, GameForm, Modal, Cover...
│       ├── context/        AuthContext (current user + token)
│       ├── pages/          Login, Register, Dashboard, Library
│       ├── constants.ts    genres, platforms, statuses, sort options
│       └── types.ts        TypeScript types
├── server/                 Express API
│   └── src/
│       ├── config/         MongoDB connection
│       ├── middleware/     JWT check, error handler
│       ├── routes/         auth, games, stats
│       ├── utils/          validation, error helper
│       ├── index.js        server entry point
│       └── seed.js         demo data
├── screenshots/
└── start.bat               Windows: start everything with a double-click
```

## Requirements

- [Node.js](https://nodejs.org/) 20.19 or newer (22 LTS is recommended)
- MongoDB, one of these:
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community) on your computer. On Windows you can also install it with `winget install MongoDB.Server`. It runs as a Windows service, so it starts automatically (address `127.0.0.1:27017`).
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster in the cloud.

## Installation and running

> **Windows shortcut:** when MongoDB is installed, double-click `start.bat`. On the first run it creates `server/.env` with a random `JWT_SECRET` and installs the packages. Then it starts the API and the website in two windows and opens the browser. To add the demo games, run `npm run seed` in the `server` folder once (step 3). The manual steps below do the same thing.

### 1. Install the dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 2. Create the `.env` file

In the `server` folder copy `.env.example` to `.env`:

```bash
cd server
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Open `server/.env` and set at least `JWT_SECRET` to a long random string. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

| Variable | Description | Default in `.env.example` |
| --- | --- | --- |
| `PORT` | API port | `5050` |
| `MONGODB_URI` | MongoDB connection string (the last part is the database name) | `mongodb://127.0.0.1:27017/game_library` |
| `JWT_SECRET` | Secret for signing tokens (**required**) | `change_this_to_a_long_random_string` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Address of the React app (CORS) | `http://localhost:5180` |

If you use MongoDB Atlas, put your Atlas connection string into `MONGODB_URI`.

### 3. (Optional) Add demo data

```bash
cd server
npm run seed
```

This creates a demo account with 16 games:

- Email: `demo@gamelibrary.dev`
- Password: `Demo1234`

### 4. Start the app

Use two terminals.

**Terminal 1 - API** (http://localhost:5050):

```bash
cd server
npm run dev
```

**Terminal 2 - React app** (http://localhost:5180):

```bash
cd client
npm run dev
```

Open http://localhost:5180 in your browser.

> The React dev server forwards every `/api/...` request to the Express server (see `client/vite.config.ts`), so you do not need to configure URLs in the frontend.

If MongoDB is not running, the API prints `Cannot connect to MongoDB. Is MongoDB running?` and stops.

### Production build of the frontend

```bash
cd client
npm run build      # creates client/dist
npm run preview    # serves the build on http://localhost:4173 (the API must be running)
```

## Screenshots

| Library | Filtered by genre |
| --- | --- |
| ![Library](screenshots/library.png) | ![Filtered](screenshots/library-filtered.png) |

| Edit game | Validation |
| --- | --- |
| ![Edit game](screenshots/edit-game.png) | ![Validation](screenshots/add-game-validation.png) |

| Login | Tablet |
| --- | --- |
| ![Login](screenshots/login.png) | <img src="screenshots/tablet-library.png" width="380"> |

Phone:

| Library | Dashboard | Menu | Add game |
| --- | --- | --- | --- |
| <img src="screenshots/mobile-library.png" width="190"> | <img src="screenshots/mobile-dashboard.png" width="190"> | <img src="screenshots/mobile-menu.png" width="190"> | <img src="screenshots/mobile-add-game.png" width="190"> |

## API

All responses are JSON. Errors look like this:

```json
{ "message": "Validation failed", "errors": { "title": "Title is required (up to 100 characters)" } }
```

Routes marked with a lock need the header `Authorization: Bearer <token>`.

### Auth

| Method | Route | Lock | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | | Create an account. Body: `name`, `email`, `password`. Returns `{ token, user }` |
| POST | `/api/auth/login` | | Log in. Body: `email`, `password`. Returns `{ token, user }` |
| GET | `/api/auth/me` | yes | Returns the current user |

Registration rules:

| Field | Rules |
| --- | --- |
| `name` | 2 to 30 characters |
| `email` | a valid email address (saved in lowercase, must be unique) |
| `password` | at least 8 characters, with at least one letter and one number. Maximum 72 bytes (this is the bcrypt limit; Russian or Hebrew letters take 2 bytes each) |

Logging out is done in the browser by removing the token.

### Games

| Method | Route | Lock | Description |
| --- | --- | --- | --- |
| GET | `/api/games` | yes | List my games. Optional query: `search`, `genre`, `platform`, `status`, `sort` |
| GET | `/api/games/:id` | yes | Get one game |
| POST | `/api/games` | yes | Add a game |
| PUT | `/api/games/:id` | yes | Update a game |
| DELETE | `/api/games/:id` | yes | Delete a game |

Game body (POST and PUT):

```json
{
  "title": "Hades",
  "coverUrl": "https://example.com/hades.jpg",
  "genre": "Action",
  "platform": "PC",
  "releaseYear": 2020,
  "status": "Completed",
  "rating": 9
}
```

| Field | Rules |
| --- | --- |
| `title` | required, up to 100 characters |
| `coverUrl` | optional, must be an `http` or `https` link |
| `genre` | one of: Action, Adventure, RPG, Shooter, Strategy, Simulation, Sports, Racing, Puzzle, Horror, Platformer, Fighting, Other |
| `platform` | one of: PC, PlayStation 5, PlayStation 4, Xbox Series X/S, Xbox One, Nintendo Switch, Mobile, Other |
| `releaseYear` | whole number from 1970 to (current year + 2) |
| `status` | `Playing`, `Completed`, `Planned` or `Dropped` |
| `rating` | optional, whole number from 1 to 10 (`null` = not rated) |

`sort` values: `newest` (default), `oldest`, `title_asc`, `title_desc`, `rating_desc`, `year_desc`, `year_asc`.

### Stats

| Method | Route | Lock | Description |
| --- | --- | --- | --- |
| GET | `/api/stats` | yes | Numbers for the dashboard: total games, games by status, average rating, favorite genre, counts by genre and platform, top rated and recently added games |

### Status codes

| Code | Meaning |
| --- | --- |
| 200 / 201 | Success / created |
| 400 | Validation error |
| 401 | Missing, invalid or expired token, or wrong email / password |
| 404 | Game or route not found (also returned for games that belong to another user) |
| 409 | Email is already registered |
| 413 | Request body is too large (limit 10 KB) |
| 500 | Unexpected server error |

## Security notes

- Passwords are never stored. Only a `bcrypt` hash (10 salt rounds) is saved.
- Login errors say "Invalid email or password" for both a wrong email and a wrong password.
- Tokens are signed with `JWT_SECRET` (HS256) and expire after 7 days. The server rejects expired, changed or unsigned tokens.
- The browser keeps the token in `localStorage`. This is simple and fine for a course project. A real product would usually use an `httpOnly` cookie.
- Every games query includes the `userId` from the token, so a user can never read, edit or delete another user's games.
- The server validates all input again, even if the browser already checked it. Only strings are accepted for text fields, and filter values must come from the allowed lists (protection from NoSQL injection).
- The search text is escaped before it is used in a regular expression.
- Secrets live in `.env`, which is listed in `.gitignore`.

## Notes

- Demo covers use images from the Steam CDN. If you are offline, the app shows a colored placeholder instead.
- The cover is just a link: you can paste any image URL.
