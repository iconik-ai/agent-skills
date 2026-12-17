# Agent Skills for Claude Code, Codex, Cursor and Gemini CLI

Ten of the most-installed skills on [Iconik](https://www.iconikai.com) (iconikai.com), the registry of versioned, scanned agent skills. Each folder is a standard `SKILL.md` skill that follows the [Agent Skills specification](https://agentskills.io/specification), so it works in Claude Code, Claude.ai, OpenAI Codex, Cursor, Gemini CLI and other agents that support the format. Skills with bundled scripts also need Python or Node.js.

Install counts are from iconikai.com on 18 December 2026.

| Skill | What it does | Installs on Iconik |
|---|---|---|
| [app-store-assets](skills/app-store-assets) | Designs an app icon and store screenshots, then exports the App Store, Google Play and web sizes, with bundled Python scripts. | 50,012 |
| [web-page-copy](skills/web-page-copy) | Writes or rewrites homepage, landing and pricing page copy, keeping only claims the business can back up. | 19,382 |
| [cold-outreach](skills/cold-outreach) | Writes B2B cold emails and follow-ups, checks the sending setup (SPF, DKIM, DMARC, warm-up) and diagnoses why nobody replies. | 11,995 |
| [variant-studio](skills/variant-studio) | Designs three versions of a screen with your own shadcn/ui components, compares them side by side, then builds the one you pick. | 10,550 |
| [ui-visual-direction](skills/ui-visual-direction) | Gives a page or app screen a visual direction from its real subject and audience: palette, type, layout and accessibility basics. | 8,923 |
| [organic-growth](skills/organic-growth) | One playbook for SEO, getting cited in AI answers (GEO/AEO), blog posts, social captions and a content calendar. | 7,217 |
| [explain-with-diagrams](skills/explain-with-diagrams) | Draws architecture, flow, sequence, state and data diagrams from an idea or a real codebase, rendered offline with Node scripts. | 5,823 |
| [canvas-short-film](skills/canvas-short-film) | Makes a short animated film drawn frame by frame on one HTML canvas, with no image or video assets, and renders an MP4. | 4,102 |
| [scroll-driven-pages](skills/scroll-driven-pages) | Builds scroll-driven pages in plain HTML, CSS and JavaScript: image-sequence scrubbing, parallax, pinned scenes. | 1,893 |
| [natural-voice-rewrite](skills/natural-voice-rewrite) | Rewrites text that reads as machine-written so it sounds like a person, and checks that facts, names and numbers are kept. | 1,388 |

The skills are written by [Embedding Labs](https://www.iconikai.com/org/embedding-labs) and published on Iconik. This repository is a mirror. The page linked at the top of each `SKILL.md` has the latest version, its changelog and the scan result.

## Install

```bash
git clone https://github.com/iconik-ai/agent-skills.git
```

### Claude Code

Copy a skill folder into your personal skills folder (every project) or a repository's `.claude/skills/` folder (that project only):

```bash
mkdir -p ~/.claude/skills
cp -R agent-skills/skills/organic-growth ~/.claude/skills/
```

Run `/skills` to check it loaded, or call it with `/organic-growth`.

### OpenAI Codex, Cursor, Gemini CLI and Antigravity

These agents read `.agents/skills/` in a project and `~/.agents/skills/` in your home folder:

```bash
mkdir -p ~/.agents/skills
cp -R agent-skills/skills/organic-growth ~/.agents/skills/
```

In Codex, call it with `$organic-growth`. Gemini CLI asks before it activates a skill.

### From Iconik, with updates and version pinning

Iconik serves every skill over one MCP server. Add it once, sign in with OAuth, then ask your agent to install a skill by name:

```bash
# Claude Code
claude mcp add --scope user --transport http iconik https://api.iconikai.com/mcp

# Codex
codex mcp add iconik --url https://api.iconikai.com/mcp
```

Installing from Iconik gives you the scanned release, update checks and the option to pin a version. Browse more skills at [iconikai.com/explore](https://www.iconikai.com/explore).

## Before you install

Read a skill before you use it, as you would any dependency. Four skills include command-line scripts:

- `app-store-assets`: Python scripts that resize images.
- `explain-with-diagrams`, `canvas-short-film`, `scroll-driven-pages`: Node.js scripts that render files locally.

`variant-studio` also includes an HTML template that loads Tailwind from a CDN. The other five are Markdown only. For a step-by-step review, see [How to check a Claude skill before you install it](https://www.iconikai.com/blog/claude-skills).

## Guides

- [Claude Skills: what they are and how to install them](https://www.iconikai.com/blog/claude-skills)
- [Agent skills: one SKILL.md for Claude Code, Codex, Cursor and Gemini](https://www.iconikai.com/blog/agent-skills)
- [Claude Code skills vs plugins, subagents, hooks and MCP](https://www.iconikai.com/blog/claude-code-skills-vs-plugins)
- [The best Claude skills, grouped by the job you repeat](https://www.iconikai.com/blog/best-claude-skills)

## License

MIT, unless a skill folder has its own `LICENSE` file. See [LICENSE](LICENSE).
