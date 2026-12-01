# Knowledge folders

Drop files here to teach the agents. Each agent reads **its own folder** and
**`shared/`** before every task.

| Folder | Agent | Persona |
|---|---|---|
| `shared/` | everyone | — |
| `orchestrator/` | Orchestrator | Ace |
| `meta-agent/` | Meta agent | Mason |
| `product-strategist/` | Product & business strategist | Sloane |
| `blackjack-expert/` | Blackjack rules & game-math expert | Dex |
| `solution-architect/` | Solution architect | Theo |
| `ui-designer/` | UI designer (glassmorphism) | Lumi |
| `ux-designer/` | UX & customer-journey designer | Kai |
| `frontend-developer/` | Front-end game developer | Riley |
| `qa-engineer/` | QA / test engineer | Quinn |
| `netlify-expert/` | Netlify deployment expert | Nova |

**What works well:** Markdown or text notes, PDFs, screenshots and images (agents
can view them), links with a line saying why they matter, examples of things you
like or dislike.

**Tips**
- Name files so the topic is obvious: `glass-references.md`, `tone-of-voice.md`.
- Say what you want the agent to do with it at the top of the file.
- Don't put passwords, API keys or tokens here. This folder is committed to Git.
- This is *your* input. Each agent also keeps its own memory in
  `.claude/agent-memory/<agent-id>/`, which the agent writes itself.
