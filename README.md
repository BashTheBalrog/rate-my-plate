# Rate My Plate 📸

A multimodal AI web app that analyzes photos of your meals, fridge, or desk setup—either roasting them like a ruthless critic or generating a 5-minute recipe from visible ingredients.

**Live Demo:** https://your-vercel-link.vercel.app

## Features
- **AI Vision Analysis:** Upload an image or snap a photo directly from your phone camera (`capture="environment"`)
- **Two Modes:** 🔥 *Roast My Meal* (brutal score out of 10 + critique) and 🍳 *5-Minute Recipe* (instant meal ideas from fridge/pantry photos)
- **Neural Meme Voices:** Reads roasts and recipes aloud using `msedge-tts` (Unhinged Gremlin, British Villain, TikTok Narrator, Chaotic Aussie)
- **Shareable Roast Cards:** Generates and downloads a 1080×1350 PNG card combining your photo and AI verdict using HTML5 Canvas

## Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **AI & Audio:** Google Gemini Vision API (`@google/genai`), `msedge-tts`
- **Deployment:** Vercel

## Run Locally
1. Clone the repo and install dependencies:
   ```bash
   npm install

Create a .env.local file in the root directory:

Code snippet
GEMINI_API_KEY=your_gemini_api_key
Start the development server:

Bash
npm run dev

Save (`Ctrl + S`), then push it to GitHub:

```powershell
git add README.md
git commit -m "update README with features and setup guide"
git push
