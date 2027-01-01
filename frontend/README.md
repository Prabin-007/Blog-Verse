# Blog Verse frontend

React 19, Vite, React Router and Tailwind CSS.

## Run it

1. Start the backend on port 8000.
2. In this folder, run `npm install` and then `npm run dev`.

Vite forwards every `/api` request to the backend, so no API address is needed.

To show the Google button, put `VITE_GOOGLE_CLIENT_ID` in `frontend/.env`, with the same value as the backend's `GOOGLE_CLIENT_ID`. Without it the button is hidden.

## Folders

| Folder | What is in it |
|---|---|
| `src/pages` | One file for each page. The routes are in `src/App.jsx`. |
| `src/components` | Parts that pages share |
| `src/context` | The signed-in user and the light or dark theme |
| `src/hooks` | Page title and page colour |
| `src/utils` | API requests, colours, dates and read posts |

Colours and fonts are set once, in `src/index.css`.

## Deploy to Vercel

Before the first deploy, replace `YOUR-RENDER-URL` in `vercel.json` with the address of your backend on Render. Keep the `/api` rule above the other one.

## Check it

`npm run lint` and `npm run build`
