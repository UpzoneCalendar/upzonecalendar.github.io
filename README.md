<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/9d2759c2-f1fc-40af-898f-639aa2e7f59d

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## GitHub Pages

This project is configured for GitHub Pages deployment through GitHub Actions.

1. Create a GitHub repository and push this project to the `main` branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from **Actions**).
4. GitHub Pages will publish the generated `dist` folder.

The Vite `base: './'` setting is intentional so the app works as a GitHub Pages project site.
