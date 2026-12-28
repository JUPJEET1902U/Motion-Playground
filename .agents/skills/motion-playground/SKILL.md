---
name: motion-playground
description: Select, tune and validate Motion Playground experiments in Codex.
---

# Motion Playground for Codex

Check git status first. Preserve unrelated edits. Add a regression assertion in scripts/studio.mjs for any changed export or viewport behavior.

1. Match the desired interaction to COMPONENT_REGISTRY.json. Open its preview hash on the local server.
2. Read defaults, ranges and options from src/experiments/registry.js. For a saved preset match experiment ID and version 1, then apply values, speed and playing. Avoid guessing unsupported controls.
3. Use the matching standalone snippet in src/data/sources.js with its listed dependency. Map settings to supported props manually. Keep the React Bits effect inside the app and preserve its license.
4. Check reduced motion, keyboard use, narrow screens and animation cleanup. Follow README.md for the build and browser checks. Report any untested behavior.
