# Universal AI Animation Skills

## Overview
This document defines reusable skills and instructions compatible with OpenCode, Codex, and Hermes AI agents. The skills teach agents how to select, customize, and animate components for website development while respecting upstream licenses and maintaining professional visual quality.

## Component Registry

### Format
```json
{
  "name": "Component Name",
  "category": "text-animations|animated-backgrounds|interactive-buttons|...",
  "description": "Brief description",
  "upstream": "react-bits/@react-bits/ComponentName or custom",
  "dependencies": ["react", "three", "motion", ...],
  "props": [
    { "name": "propName", "type": "string|number|boolean", "default": "defaultValue", "description": "..." },
    ...
  ],
  "animation": {
    "type": "keyframe|timeline|physics",
    "duration": "number",
    "easing": "string",
    "properties": ["prop1", "prop2"]
  },
  "license": "MIT|MIT + Commons Clause|proprietary",
  "install": "npm install @react-bits/ComponentName or npx shadcn@latest add @react-bits/ComponentName-TS-TW",
  "usage": "<ComponentName prop={value} />",
  "performance": "milliseconds of GPU time, memory impact",
  "accessibility": "reduced-motion support level"
}
```

### Motion Playground Component Registry

| Name | Category | Upstream | Dependencies | Key Props |
|------|----------|----------|-------------|-----------|
| KineticType | text-animations | Custom (Motion Playground) | react, animejs | style, duration, staggerMs, loop, color, fontSize |
| MagneticButtons | interactive-buttons | Custom (Motion Playground) | react, motion | strength, radius, feel, field, pulse |
| OrbitalObject | animated-backgrounds | Custom (Motion Playground) | react, three, motion | geometry, distortion, spin, palette, speed |
| CursorField | cursor-effects | Custom (Motion Playground) | react, motion | lag, trail, mode, blend, autopilot |
| CardDeck | interactive-cards | Custom (Motion Playground) | react, gsap | layout, depth, duration, spin |
| ParticleField | particle-effects | Custom (Motion Playground) | react, three, motion | formation, energy, size, glow |
| SlowScroll | scroll-animations | Custom (Motion Playground) | react, lenis, gsap | glide, multiplier |
| PageTurn | page-transitions | Custom (Motion Playground) | react, gsap | perspective, weight, paper, speed |
| PageWipe | page-transitions | Custom (Motion Playground) | react, gsap | style, duration, palette, speed |
| CinematicScroll | scroll-animations | Custom (Motion Playground) | react, gsap | pace, depth, vignette |
| TimelineConsole | scroll-animations | Custom (Motion Playground) | react, motion | path, duration, easing, loop |

## Skill: Select Component for Website

### Command
```
add-component <component-name> [props]
```

### Description
Select a component from the registry for a website project. The skill checks licensing, determines installation method, and generates the import statement.

### Example
```
add-component KineticType style="Wave" color="#d7ff5f"
```
Generates:
```json
{
  "component": "KineticType",
  "import": "import KineticType from '../experiments/KineticType';",
  "props": { "style": "Wave", "color": "#d7ff5f" },
  "license": "MIT (original Motion Playground component)",
  "install": "No additional installation needed (already included in project)"
}
```

### License Check
- MIT + Commons Clause: Free for personal/commercial use, no redistribution of modified library
- Custom components: Included with project, not for standalone distribution
- React Bits components: Check `https://reactbits.dev/license` for each component

## Skill: Customize Component

### Command
```
customize-component <component-name> [prop-changes]
```

### Description
Generate code to customize an existing component. The skill provides the modified component code with the new prop values, keeping the original animation logic intact.

### Example
```
customize-component KineticType --style Flip --color "#ff6b4a" --speed 1.5
```
Generates:
```javascript
// Modified KineticType with new props
<KineticType
  style="Flip"
  color="#ff6b4a"
  speed={1.5}
  loop={true}
/>
// Original animation logic preserved; only prop values changed
```

### License Note
- Only customize components where licensing permits
- For MIT + Commons Clause: Free to modify and use in personal projects
- Do not redistribute modified components as standalone libraries

## Skill: Install React Bits Component

### Command
```
install-react-bits <component-name>
```

### Description
Provide the installation method for a React Bits component. The skill checks the registry and provides the appropriate installation command.

### Example
```
install-react-bits SplitText
```
Generates:
```bash
npx shadcn@latest add @react-bits/SplitText-TS-TW
# Or:
npm install @react-bits/SplitText
```

### Registry Lookup
```
https://reactbits.dev/r/SplitText.json
```

## Skill: Verify Browser Behavior

### Command
```
verify-browser <component-name> [browser]
```

### Description
Provide browser compatibility information for a component. The skill checks the component's requirements and provides test results.

### Example
```
verify-browser OrbitalObject Chrome
```
Generates:
```json
{
  "component": "OrbitalObject",
  "browser": "Chrome",
  "status": "fully functional",
  "tested": "yes",
  "requirements": ["WebGL 2.0", "Web Audio API"],
  "performance": "60fps on Intel UHD 630",
  "reduced-motion": "respects prefers-reduced-motion"
}
```

## Skill: Performance Optimization

### Command
```
optimize-performance <component-name>
```

### Description
Provide optimization tips for a component. The skill analyzes the component's dependencies and animation logic to suggest performance improvements.

### Example
```
optimize-performance ParticleField
```
Generates:
```json
{
  "component": "ParticleField",
  "optimizations": [
    "Reduce particle count for lower GPU usage",
    "Use adaptive quality tier on integrated GPUs",
    "Pause animation on scroll out of viewport",
    "Respect prefers-reduced-motion setting",
    "Throttle resize event handlers"
  ],
  "target-hardware": ["Intel Core i5-10505", "Intel UHD Graphics 630", "16 GB RAM"],
  "baseline-fps": "30fps on integrated GPU, 60fps on discrete GPU"
}
```

## Skill: Accessibility Validation

### Command
```
validate-accessibility <component-name>
```

### Description
Provide accessibility validation for a component. The skill checks reduced-motion support, keyboard navigation, and ARIA labels.

### Example
```
validate-accessibility TimelineConsole
```
Generates:
```json
{
  "component": "TimelineConsole",
  "reduced-motion": "fully supported - animation pauses when preferred",
  "keyboard": "fully supported - Arrow keys navigate pages, Enter toggles play/pause",
  "ARIA": "complete - all interactive elements have proper labels",
  "tested": "yes on Chrome, Firefox, Safari"
}
```

## Getting Started

1. **Add the registry** to your agent's configuration:
```json
{
  "registries": {
    "@motion-playground": "https://github.com/JUPJEET1902U/Motion-Playground/raw/main/COMPONENT_REGISTRY.json"
  }
}
```

2. **Connect your client**:
```bash
npx code --mcp-init
# Or: npx codebox --register-motion-playground
```

3. **Ask for components**:
```
"Find me a text animation component with color customization and reduced-motion support"
```

4. **Install and run**:
```
npx shadcn@latest add @motion-playground/KineticType-TS-TW
```

## Contributing Skills

To add a new skill:
1. Define the skill in `PHASE5_AI_ANIMATION_SKILLS.md`
2. Test the skill with the target AI agents
3. Update the component registry with new entries
4. Ensure all license requirements are met
5. Submit a pull request to the Motion Playground repository