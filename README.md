# Mochi Chat ♡

A mobile-first pastel chat UI with locally saved characters and conversations.

## Included
- `index.html`: chat interface, character list, custom character creator, local chat history, JSON export.
- `worker.js`: Cloudflare Worker proxy for Gemini. The API key stays server-side.
- No API key is included.

## Run the interface locally
Open `index.html` in a browser. Chat history is stored in that browser/device. Without a Worker URL, the UI works but AI replies are not enabled.

## Enable AI replies (free tier availability and limits can change)
1. Create a Gemini API key in Google AI Studio. Check the current free-tier availability and limits before using it.
2. Create a Cloudflare Worker and paste the contents of `worker.js`.
3. In the Worker settings, add a secret named `GEMINI_API_KEY` with your key. Never paste the key into `index.html`, a public repository, or a chat.
4. Deploy the Worker and copy its `workers.dev` URL.
5. Open Mochi Chat > Cài đặt AI and paste the Worker URL.

The browser sends recent conversation messages to your Worker; the Worker calls Gemini and returns the reply. The current starter stores chats only in the local browser, not in a cloud account. Export a JSON backup if you want a copy.

## Publish the static site
Upload `index.html` to a static host such as Cloudflare Pages or GitHub Pages. Deploy the Worker separately. Add your Worker URL in the app settings.

## Notes
- The app currently keeps up to the latest 24 chat messages in each AI request.
- Character cards and chats are saved in localStorage on this device/browser.
- This is a starter project, not an account-based multi-device service.
