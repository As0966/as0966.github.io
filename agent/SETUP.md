# Turn on the AI assistant ("Ask about Bayisa")

The chat window already works on the site. Until you finish these steps it answers from a short built-in list.
After them, it uses a real AI model that answers only from `agent/knowledge.md`.

Time: about 20 minutes. You need Node.js 18 or newer (`node -v`).

## 1. Get an Anthropic API key and set a spending limit
1. Sign in at https://console.anthropic.com and add a payment method.
2. **Settings → Limits:** set a low monthly limit (for example 5 USD). The assistant uses the small Haiku model with short answers, so normal traffic costs very little, and the limit protects you if someone abuses it.
3. **API keys → Create key.** Copy it. Never put it in the website or on GitHub.

## 2. Create the Worker on Cloudflare (free plan)
1. Make a free account at https://dash.cloudflare.com.
2. In a terminal:
   ```bash
   cd ~/as0966.github.io/agent/worker
   npx wrangler login                          # opens the browser, click Allow
   npx wrangler secret put ANTHROPIC_API_KEY   # paste the key when asked
   npx wrangler deploy
   ```
3. The last command prints a URL like `https://ask-bayisa.<your-name>.workers.dev`. Copy it.

## 3. Connect the website
1. Open `assets/agent/chat.js` and put the URL on the first line:
   ```js
   const AGENT_URL = 'https://ask-bayisa.<your-name>.workers.dev';
   ```
2. Commit and push. Open https://as0966.github.io, click **Ask about Bayisa** and ask "What has he published?".

## Keeping it up to date
- The assistant reads `agent/knowledge.md` from your live site (refreshed every 10 minutes). When something changes (a new paper, a new job), edit that file and push. No redeploy needed.
- Put **only public facts** in that file. The assistant cannot know anything else, which is what protects your unpublished work.

## If something goes wrong
| What you see | What to do |
|---|---|
| The chat gives the short built-in answers | `AGENT_URL` is empty or wrong in `assets/agent/chat.js` |
| "The assistant is unavailable right now" | Check the key with `npx wrangler secret list`, and the monthly limit and credit in the Anthropic Console |
| It works on the live site but not locally | Only `https://as0966.github.io` and `http://localhost:8765` are allowed; add others to `ALLOWED_ORIGINS` in `worker.js` and run `npx wrangler deploy` again |

Each visitor can ask 30 questions per hour; change `PER_IP_PER_HOUR` in `worker.js` if needed.
