# Blog Verse

A blog platform built with the MERN stack. Anyone can read. Members write posts in Markdown, comment, like, save posts for later, and get AI help with summaries and grammar.

Live: [blog-verse-pink.vercel.app](https://blog-verse-pink.vercel.app)

---

## Features

**Reading**
- Open any post without an account
- Search, filter by tag, and browse page by page
- Related posts, author profiles, and a mark on posts you have already read
- Light and dark theme

**Writing**
- Markdown posts with tags, a cover image and a preview
- Grammar suggestions that change nothing until you accept them
- A dashboard with your posts, comments, liked posts and saved posts

**Accounts**
- Sign in with email and password or with Google
- Password reset by email. Links work once, expire after 30 minutes and sign out every device
- Profile with a photo and a short bio

**Under the hood**
- Sessions are stored in MongoDB, so signing out really ends them
- Passwords are hashed with bcrypt
- Rate limits on sign-in, sign-up, password reset and AI requests
- Public posts are cached in Redis. The app also works without it

---

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Axios, react-markdown |
| Backend | Node.js, Express 5, Mongoose, Zod, Multer, Helmet |
| Data | MongoDB Atlas, Redis (optional) |
| Services | Cloudinary (images), Google Gemini (AI), Brevo (email), Google sign-in |
| Tests | node:test, Supertest, mongodb-memory-server |
| Hosting | Vercel (frontend), Render (backend) |

---

## Project structure

```
Blog-Verse/
├── backend/
│   ├── app.js            builds the Express app
│   ├── server.js         connects to the database and starts the app
│   ├── dev-server.js     starts the app with demo content
│   ├── config/           settings, MongoDB, Redis and Cloudinary
│   ├── routes/           the address of every endpoint
│   ├── validation/       the rules for every form
│   ├── middlewares/      sign-in checks, rate limits, uploads and errors
│   ├── controllers/      one function per endpoint
│   ├── services/         sessions, cache, email, images, AI and related posts
│   ├── models/           MongoDB collections
│   ├── utils/            small helpers
│   ├── demo/             made-up posts for demo mode
│   └── tests/
└── frontend/
    ├── vercel.json       sends /api requests to the backend
    └── src/
        ├── pages/        one file per page
        ├── components/   shared pieces of the interface
        ├── context/      signed-in user and theme
        ├── hooks/
        └── utils/
```

Every request takes the same path: **route → validation → controller → service**.

---

## Try it in demo mode

Demo mode needs no accounts and no `.env` file. It starts the backend with a temporary database and 14 example posts. You need Node.js 22 or newer.

```bash
git clone https://github.com/Prabin-007/Blog-Verse.git
cd Blog-Verse/backend
npm install
npm run dev:demo
```

The first start downloads a copy of MongoDB, which can take a few minutes. In a second terminal:

```bash
cd Blog-Verse/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The demo sign-in is printed in the backend terminal, and so are password reset links. Image uploads, AI and Google sign-in are switched off. Everything you add is lost when the demo server stops.

---

## Local setup with your own database

1. Copy `backend/.env.example` to `backend/.env`. Only `MONGO_URI` and `FRONTEND_URL` are required.
2. Start the backend on `http://localhost:8000`:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. Start the frontend on `http://localhost:5173`:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The frontend's development server forwards `/api` to port 8000, so keep `PORT=8000`.

---

## Tests

```bash
cd backend
npm test
```

The tests use a temporary in-memory MongoDB. They never read `.env` and never contact a real service.

---

## Environment variables

**Backend (`backend/.env`)**

| Variable | Required | Used for |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection, ending in the database name `/blogverse_v2` |
| `FRONTEND_URL` | Yes | Address of the website, used in password reset links |
| `PORT` | No | Port of the backend, 8000 by default |
| `NODE_ENV` | On the live server | `production` makes the sign-in cookie https-only |
| `TRUSTED_PROXY_COUNT` | On the live server | Lets the rate limits see each visitor's real address |
| `REDIS_URL` | No | Caching |
| `GEMINI_API_KEY` | No | AI summaries and grammar suggestions |
| `GEMINI_MODEL` | No | AI model, `gemini-3.5-flash-lite` by default |
| `GOOGLE_CLIENT_ID` | No | Google sign-in |
| `BREVO_API_KEY`, `EMAIL_FROM` | No | Password reset emails. `EMAIL_FROM` must be a sender you verified in Brevo |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Cover images and profile photos |

When an optional setting is missing, the app still starts. It prints a warning, and that feature answers that it is not set up yet.

**Frontend (`frontend/.env`)**

| Variable | Required | Used for |
|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | No | Google sign-in, the same value as `GOOGLE_CLIENT_ID` |

---

## API endpoints

Every address starts with `/api`. Errors look like `{ "error": "text" }`. **(member)** means that you must be signed in.

**Auth**

| Method | Address | Does |
|---|---|---|
| POST | `/auth/signup` | Creates an account and signs in |
| POST | `/auth/signin` | Signs in with email and password |
| POST | `/auth/google` | Signs in with Google |
| POST | `/auth/logout` | Ends the session |
| GET | `/auth/me` | The signed-in user, or `null` |
| POST | `/auth/forgot-password` | Sends a reset link |
| POST | `/auth/reset-password` | Sets a new password |

**Posts**

| Method | Address | Does |
|---|---|---|
| GET | `/blogs?page=&search=&tag=` | 12 posts per page, newest first |
| GET | `/blogs/tags` | The most used tags |
| GET | `/blogs/:id` | One post with its comments |
| GET | `/blogs/:id/related` | Up to 4 posts that share a tag |
| POST | `/blogs` **(member)** | Publishes a post |
| PUT | `/blogs/:id` **(member)** | Edits a post (author) |
| DELETE | `/blogs/:id` **(member)** | Deletes a post (author or admin) |
| PUT, DELETE | `/blogs/:id/like` **(member)** | Likes or unlikes |
| PUT, DELETE | `/blogs/:id/bookmark` **(member)** | Saves or unsaves |

**Comments**

| Method | Address | Does |
|---|---|---|
| POST | `/comments/:blogId` **(member)** | Adds a comment |
| DELETE | `/comments/:id` **(member)** | Deletes a comment (its writer or an admin) |

**Users**

| Method | Address | Does |
|---|---|---|
| GET | `/users/me/blogs`, `/liked`, `/saved`, `/comments` **(member)** | Lists for the dashboard |
| PATCH | `/users/me` **(member)** | Changes your name, bio or photo |
| GET | `/users/:id?page=` | Public author page |

**AI**

| Method | Address | Does |
|---|---|---|
| POST | `/ai/summary/:id` **(member)** | Creates a summary once and saves it for every reader |
| POST | `/ai/grammar` **(member)** | Suggests corrections without saving anything |

---

## Deployment

The browser only talks to Vercel, and Vercel forwards `/api` to Render. Both parts then share one address, so the sign-in cookie works in every browser.

### Backend on Render

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `npm ci --omit=dev` |
| Start command | `npm start` |

Add the variables from the table above, with `NODE_ENV=production` and `FRONTEND_URL` set to your Vercel address. For caching, create a Key Value instance in the same region, set its eviction policy to `allkeys-lru`, and copy its internal address into `REDIS_URL`.

### Frontend on Vercel

Set the root directory to `frontend` and the framework to Vite. Then put your Render address into the first rule of `frontend/vercel.json`:

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://YOUR-RENDER-URL.onrender.com/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

The order matters. The second rule sends every other address to the React app, so refreshing a page works.

### Replacing version 1 without breaking it

Version 2 uses a new API and a new database, so version 1 pages cannot talk to it. Run both side by side until version 2 is tested.

1. Push the `v2` branch. Then create a second Render web service from it, and leave the version 1 service alone.
2. Put the new service's address into `frontend/vercel.json` on the `v2` branch and push again. Vercel makes a preview address for the branch.
3. Set `FRONTEND_URL` on the new service to the preview address, and test there.
4. When everything works, change `FRONTEND_URL` to the real address, set the new Render service to deploy from `main`, and merge `v2` into `main`.
5. Keep the version 1 service for a few days in case you need to go back, then delete it.

### Finding TRUSTED_PROXY_COUNT

Requests pass through several servers before they reach the backend. Each one adds an address to the `X-Forwarded-For` list. If the count is too low, all visitors share the same rate limits. If it is too high, a visitor can fake their address.

1. Make yourself an admin (see below) and sign in on the Vercel address of the site.
2. Open `/api/admin/proxy-count` on that same address, not on the Render address.
3. Set `TRUSTED_PROXY_COUNT` on Render to the `suggestedCount` it shows, and let Render redeploy.
4. Open the page again. `currentCountIsRight` should be `true`.

### Making someone an admin

In MongoDB Atlas, open the `users` collection of the `blogverse_v2` database, find the person by email, and change `role` from `USER` to `ADMIN`. It works at once. An admin can delete any post or comment and open the pages under `/api/admin`. There is no way to become an admin through the website, on purpose.

---

## Future upgrades

- Stronger limits against spam and automated requests
- Email confirmation for new accounts
- Extra browser security headers
- Account deletion and "sign out everywhere"
- More admin tools
- Personal recommendations with MongoDB Atlas Vector Search

---

## Author

Prabin Prasad — [github.com/Prabin-007](https://github.com/Prabin-007)
