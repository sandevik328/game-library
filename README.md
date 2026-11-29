# Game Library

A personal video game library where you can keep track of your games, mark your progress and rate the games you have played.

Built as a project for the Full Stack Web Development course at John Bryce.

![Dashboard](screenshots/dashboard.png)

## Features

- Sign up, log in and log out
- Add, edit and delete games in your own library
- Save a title, cover image link, genre, platform and release year
- Track game status: Playing, Completed, Planned or Dropped
- Rate games from 1 to 10
- Search, filter and sort games
- View collection statistics on the dashboard
- Responsive design for desktop, tablet and mobile

## Technologies

- Frontend: React, TypeScript, Vite, Bootstrap 5, React Router
- Backend: Node.js, Express
- Database: MongoDB (official MongoDB driver)
- Authentication: JWT and bcrypt for password hashing
- API: REST with JSON

## How to run

### Requirements

- [Node.js](https://nodejs.org/) 22.12+ (or Node.js 20.19+ within the 20.x release line)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) or a MongoDB Atlas cluster
- Git (optional if downloading the ZIP)

### Download the project

```bash
git clone https://github.com/sandevik328/game-library.git
cd game-library
```

### Quick start on Windows

Make sure Node.js is installed and your local MongoDB service is running. Double-click `start.bat` in the project folder. It creates the `.env` file with a random JWT secret if needed, installs missing dependencies and starts both the server and the client.

Open http://localhost:5180 in your browser if it does not open automatically.

### Manual setup

From the project folder, open a terminal and install the backend dependencies:

```bash
cd server
npm install
```

Copy `.env.example` to `.env`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env
# Windows PowerShell
Copy-Item .env.example .env
```

Generate a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `server/.env`. The default MongoDB address is `mongodb://127.0.0.1:27017/game_library`. If using Atlas, set `MONGODB_URI` to your own connection string, for example `mongodb+srv://myUser:myPassword@cluster0.abcde.mongodb.net/game_library?retryWrites=true&w=majority`. If the password contains special characters such as `@`, write them URL-encoded (`@` becomes `%40`), and add your IP address in Atlas under "Network Access". Keep `.env` private.

Start the backend (port 5050):

```bash
npm run dev
```

Open a second terminal in the project folder and start the frontend:

```bash
cd client
npm install
npm run dev
```

Go to http://localhost:5180 and create an account.

### Demo account (optional)

After setting up the backend, open a new terminal in the project folder:

```bash
cd server
npm run seed
```

This creates a demo account with 16 games for local testing. Running the command again resets the demo account and its games.

- Email: `demo@gamelibrary.dev`
- Password: `Demo1234`

Use your own account for personal data. The demo credentials are public.

## Screenshots

**Library**

![Library](screenshots/library.png)

**Editing a game**

![Edit game](screenshots/edit-game.png)

**Login**

![Login](screenshots/login.png)

**Mobile view**

<img src="screenshots/mobile-dashboard.png" width="260" alt="Mobile dashboard"> <img src="screenshots/mobile-library.png" width="260" alt="Mobile library">

## REST API

All responses use JSON. Protected routes require a JWT in the `Authorization: Bearer <token>` header.

| Method | Route | Login required | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Check the API |
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/games` | Yes | List, search, filter and sort games |
| GET | `/api/games/:id` | Yes | Get one game |
| POST | `/api/games` | Yes | Add a game |
| PUT | `/api/games/:id` | Yes | Edit a game |
| DELETE | `/api/games/:id` | Yes | Delete a game |
| GET | `/api/stats` | Yes | Get collection statistics |

## Notes

- Passwords are hashed with bcrypt, and users can only access their own games.
- Game covers are saved as image links. If a cover cannot load, a placeholder is displayed.
- This project is intended for local use and demonstration.

To check that the frontend builds, run `npm run build` in the `client` folder.
