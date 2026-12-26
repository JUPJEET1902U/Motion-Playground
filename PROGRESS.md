# Motion Playground V2 verification

Release candidate based on 1724063, development/v2. No merge or deployment.

| Phase | Evidence and scope |
| --- | --- |
| 1. React Bits | Shiny Text powers the gallery title, with attribution and license in public/. Only local snippets are exported. |
| 2. Catalogue | The 11 live experiments supply categories, descriptions, dependencies, controls and defaults to the checked JSON catalogue. |
| 3. Studio | Preview size, fullscreen dialog, configuration downloads, source downloads and reset tested. Added pulse count, type size and color, autopilot, additional palettes and speeds. Ring uses torus geometry. Historical mock labels and ranges are not a one-to-one specification of the current controls. |
| 4. Sections | Ten selectable live examples in Gallery.jsx. The four earlier drafts remain unused. Pricing and quotes are samples. |
| 5. Agent guides | Provided under .agents, .opencode and .hermes. Client installation and discovery untested. |
| 6. Performance and accessibility | Tested reduced-motion preview notices, Escape dismissal, WebGL software fallback tier and synthetic graphics profiles. No physical GPU benchmark or exhaustive accessibility audit. |
| 7. Verification | See below. |
| 8. GitHub | Development branch only. V1 and main remain separate. |

Clean npm ci, production build, lint, catalogue and whitespace checks passed. npm audit returned zero known vulnerabilities. The rebuilt dist matched the preview under test.

Chromium regression checks: lab controls 87, animation behaviour 58, navigation 33, turn 11, wipe 9, responsive 88, graphics quality 17. Graphics uses the dev-only test API. Other suites used production output. Additional checks cover gallery selection, control effects, preview widths and downloaded file contents for all 11 experiments. The standalone exports also built and mounted in a second Vite app. A cursor teardown race caught by that test was fixed.

These checks do not guarantee every interaction, browser or device. Verify physical touch input and hardware GPU performance separately. See README for reproduction.
