# Hermes skills (ready to copy)

Hermes loads personal skills from `~/.hermes/skills/<skill-id>/SKILL.md`.
The folders in this directory are generated from the same Motion Playground
skill source as `.opencode/skills/` and `.agents/skills/`.

Install (personal use only — this does not touch any global config file):

```bash
mkdir -p ~/.hermes/skills
cp -R skills/hermes/* ~/.hermes/skills/
```

Regenerate everything with `node scripts/generate-ai-skills.mjs`.
See `AI_SKILLS_GUIDE.md` for the full guide.
