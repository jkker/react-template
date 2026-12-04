---
name: find-skills
description: Helps users discover and install agent skills when they ask questions like "how do I do X", "find a skill for X", "is there a skill that can...", or express interest in extending capabilities. This skill should be used when the user is looking for functionality that might exist as an installable skill.
---

# Find Skills

This skill helps you discover and install skills from the open agent skills ecosystem.

## When to Use This Skill

Use this skill when the user:

- Asks "how do I do X" where X might be a common task with an existing skill
- Says "find a skill for X" or "is there a skill for X"
- Asks "can you do X" where X is a specialized capability
- Expresses interest in extending agent capabilities
- Wants to search for tools, templates, or workflows
- Mentions they wish they had help with a specific domain (design, testing, deployment, etc.)

## What is the Skills CLI?

The Skills CLI (`vpx skills`) is the package manager for the open agent skills ecosystem. Skills are modular packages that extend agent capabilities with specialized knowledge, workflows, and tools.

**Key commands:**

- `vpx skills find [query] [--owner <owner>]` - Search for skills interactively or by keyword, optionally scoped to a GitHub owner
- `vpx skills add <package>` - Install a skill from GitHub or other sources
- `vpx skills update` - Update all installed skills

**Browse skills at:** https://skills.sh/

## How to Help Users Find Skills

### Step 1: Understand What They Need

Identify the domain (e.g. React, testing, deployment), the specific task (e.g. writing tests, reviewing PRs), and whether it's common enough that a skill likely exists.

### Step 2: Check the Leaderboard First

Before running a CLI search, check the [skills.sh leaderboard](https://skills.sh/). It ranks skills by total installs, surfacing the most popular and battle-tested options (e.g. `vercel-labs/agent-skills`, `anthropics/skills`).

### Step 3: Search for Skills

If the leaderboard doesn't cover the need:

```bash
vpx skills find [query] [--owner <owner>]
```

For example:

- "how do I make my React app faster?" → `vpx skills find react performance`
- "can you help me with PR reviews?" → `vpx skills find pr review`
- "I need to create a changelog" → `vpx skills find changelog`

### Step 4: Verify Quality Before Recommending

**Do not recommend a skill based solely on search results.** Always verify:

1. **Install count**: prefer 1K+ installs. Be cautious with anything under 100.
2. **Source reputation**: official sources (`vercel-labs`, `anthropics`, `microsoft`) are more trustworthy than unknown authors.
3. **GitHub stars**: treat a skill from a repo with <100 stars with skepticism.

### Step 5: Present Options to the User

For each relevant skill give: name and what it does, install count and source, the install command, and the skills.sh link.

```
I found a skill that might help! The "react-best-practices" skill provides
React and Next.js performance optimization guidelines from Vercel Engineering.
(185K installs)

To install it:
vpx skills add vercel-labs/agent-skills@react-best-practices

Learn more: https://skills.sh/vercel-labs/agent-skills/react-best-practices
```

### Step 6: Offer to Install

If the user wants to proceed:

```bash
vpx skills add <owner/repo@skill> -y
```

Without `-g` the skill is installed at project level (this repo vendors skills in `.agents/skills/`). Add `-g` to install globally (user-level). `-y` skips confirmation prompts.

## Tips for Effective Searches

1. **Use specific keywords**: "react testing" beats "testing"
2. **Try alternative terms**: if "deploy" doesn't work, try "deployment" or "ci-cd"
3. **Check popular sources**: many skills come from `vercel-labs/agent-skills` or `ComposioHQ/awesome-claude-skills`

## When No Skills Are Found

1. Say no existing skill was found
2. Offer to help with the task directly
3. Suggest creating their own skill with `vpx skills init my-xyz-skill`
