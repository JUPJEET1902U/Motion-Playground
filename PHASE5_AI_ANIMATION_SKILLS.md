# Motion Playground integration guide

Start with COMPONENT_REGISTRY.json. Each experiment references the local React snippet and a route. Dependencies are pinned via package-lock.json. Use npm ci to install them. Studio JSON contains settings separately from standalone snippets.

The gallery title uses David Haz's React Bits Shiny Text from https://github.com/DavidHDev/react-bits/tree/main/src/content/TextAnimations/ShinyText with settings synchronization moved into an effect. See public/react-bits-license.txt. It is excluded from code export.

Project instructions live under .opencode/skills, .agents/skills and .hermes/skills. For clients without project discovery, import the motion-playground directory into their skills folder.
