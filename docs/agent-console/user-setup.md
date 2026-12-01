# Setting up the Agent Console (for you, the owner)

The Agent Console is a private page on your site (`https://<your-site>.netlify.app/agents/`).
On it you can chat with Ace and the team. When you ask for a change, the agents edit the code,
run the tests and the build, and push straight to `main`. Netlify then publishes the new
version a minute or two later.

You need no terminal and no commands. Plan for about 20 minutes, once.

## What it costs
- Each chat session has a **hard limit of $5**, counted at Anthropic's list prices. The last step
  can take it slightly over, by a few cents up to well under a dollar.
- At most **4 new sessions a day** by default (so at most about $20 a day). You can change this number (step 4).
- The page shows how much each session has spent.

## Step 1: Anthropic API key
1. Go to https://platform.claude.com and sign in.
2. Recommended: under **Workspaces**, create a workspace called `blackjackism-console`. If you
   see a spend limit option, set a monthly limit you're comfortable with (for example $50). It's your
   safety net on top of the per-session limit.
3. In that workspace, open **API keys**, click **Create key**, name it `blackjackism-netlify`
   and copy the key (it starts with `sk-ant-`). You'll paste it in step 4.
4. Note the workspace ID shown in the address bar (`wrkspc_...`). It's optional; with it, the
   page can link each session to its full trace in the Anthropic Console.

## Step 2: GitHub token (lets agents push code)
1. On GitHub: your picture → **Settings** → **Developer settings** → **Personal access tokens**
   → **Fine-grained tokens** → **Generate new token**.
2. Name: `blackjackism-agent-console`. Expiration: 90 days (set a reminder to renew it).
3. **Repository access:** *Only select repositories* → `anaocarvalho/blackjackism`.
4. **Permissions → Repository permissions → Contents: Read and write.** Leave everything else
   as it is (GitHub adds *Metadata: Read-only* by itself).
5. Generate it and copy the token (it starts with `github_pat_`).

The token is only sent to Anthropic when a session starts. Anthropic adds it to `git push` on its
own side, so the agents' computer never sees it, and neither does your browser.

## Step 3: Protect `main` from accidents (recommended)
On GitHub, open the repository → **Settings** → **Rules** → **Rulesets** → **New ruleset** →
**New branch ruleset**.
- Name: `protect main`. Enforcement: **Active**. Target: **Include default branch**.
- Tick **Restrict deletions** and **Block force pushes**.
- Do **not** tick "Require a pull request before merging": that would stop the agents pushing.
- Click **Create**.

## Step 4: Netlify settings
Your site must be connected to GitHub (see `docs/deploy.md`, Option A). Drag-and-drop sites
can't run the console.

1. In Netlify, open your site → **Site configuration** → **Environment variables** →
   **Add a variable** → **Add a single variable**. For each one below: if Netlify offers
   **Contains secret values**, tick it, and if it offers scopes, choose **Functions** only.

| Key | Value |
|---|---|
| `ANTHROPIC_API_KEY` | the `sk-ant-...` key from step 1 |
| `AGENT_CONSOLE_GITHUB_TOKEN` | the `github_pat_...` token from step 2 |
| `AGENT_CONSOLE_PASSWORD` | a new password of **at least 16 characters** that you don't use anywhere else (a password manager can make one) |
| `AGENT_CONSOLE_MAX_SESSIONS_PER_DAY` | optional, default `4` |
| `ANTHROPIC_WORKSPACE_ID` | optional, the `wrkspc_...` ID from step 1 |

2. Go to **Deploys** → **Trigger deploy** → **Deploy site**. New settings only apply after a deploy.

Never put these values in the repository, in a chat message or in a file. They live only in
Netlify.

## Step 5: First visit (one click)
1. Open `https://<your-site>.netlify.app/agents/` and enter your password.
2. Click **Set up agents**. It creates the team on Anthropic and takes about a minute. If it stops
   half-way, click it again; it carries on where it stopped.
3. Start a test session: choose **Riley**, and type *"Don't change anything. Tell me the Node
   version, then run the tests and the build and tell me if they pass."* Check that it answers
   and that the cost shows a few cents.

## Everyday use
- **New session:** pick **Ace (team)** (best for most requests) or one specialist, then type.
  Each session keeps its agent; to switch, start a new session.
- **Approve or deny:** sometimes a safety check asks you before a command runs. Read it and
  click **Allow** or **Deny**.
- **Stop:** the **Stop** button interrupts the agents at once.
- **When $5 is used up:** the session pauses for good. Anything already pushed is safe; work
  that wasn't pushed is lost. Start a new session and say what to continue.
- **After agents change their own instructions** (files in `.claude/agents/`): wait for the
  Netlify deploy, then click **Settings → Sync agents**.

## If something goes wrong
- **The site broke after a change:** in Netlify, open **Deploys**, click the last good deploy and choose
  **Publish deploy**. Then ask Ace to fix or undo the change. (If a build fails, Netlify keeps the
  old site live by itself.)
- **Turn the console off at once:** delete `AGENT_CONSOLE_PASSWORD` in Netlify and redeploy.
  The console then refuses everything.
- **A key or token may have leaked:** delete it (Anthropic: API keys; GitHub: Fine-grained tokens),
  make a new one, update it in Netlify, redeploy.
- **"GitHub token can't reach the repo":** the token expired or lacks *Contents: Read and write*
  on `blackjackism`. Make a new one (step 2).
