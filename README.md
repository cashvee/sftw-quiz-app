# Decrypt

A frontend-only learning quiz for software engineers moving into AI. Three tracks, 15 scenario-based questions, immediate feedback, visual explanations, a results recap, and a dashboard. Progress is saved in this browser with `localStorage`.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local address shown by Vite (usually http://localhost:5173).

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to its `main` branch.
2. In the repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source.
3. The included workflow builds and deploys on each push to `main`. Its run appears under **Actions**; the published URL appears under **Settings → Pages**.

`vite.config.js` uses relative asset URLs, so the app works under a repository path without changing the repository name. Navigation stays within one page, so refreshing the deployed URL works.

## Project structure

```text
src/
  App.jsx             Screens and quiz flow
  data/questions.js    Topics and question bank
  main.jsx            React entry
  styles.css          Responsive design
.github/workflows/    Pages deployment
```

To change questions, edit `src/data/questions.js`. Each question has four options, a zero-based `correct` index, a `why` explanation, a `realWorld` example, and a `visual` with steps. All data and progress live locally; there are no accounts or backend.
