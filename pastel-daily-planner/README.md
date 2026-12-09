# Pastel Daily Planner (To-Do List & Notes)

A lightweight React + Vite + Tailwind web app that saves everything locally in your browser (`localStorage`) with JSON Backup/Restore—no database required.

## Run Locally

```bash
npm install
npm run dev
```

## Deploy to Netlify (via GitHub)

1. Push this folder to a new GitHub repository.
2. Open [Netlify](https://app.netlify.com/) -> **Add new site** -> **Import an existing project**.
3. Pick your repository and click **Deploy** (`netlify.toml` already configures `npm run build` and `dist`).

## Or Deploy with Netlify Drop

```bash
npm install
npm run build
```

Then drag and drop the generated `dist` folder onto [Netlify Drop](https://app.netlify.com/drop).
