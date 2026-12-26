# Motion Playground V2 — deployment candidate

Built on development/v2 from 2a34953. All eleven experiment implementations are preserved. See README for launch instructions. The gallery uses ten live examples in Gallery.jsx, superseding the four earlier draft components. Shiny Text is the upstream integration. The other effects are local. Agent guides are included but have not been installed in the three clients.

## Verification

npm ci, npm run lint, npm run build and whitespace checks passed. Production Chromium checks passed for lab controls (84), behavior labs (58), navigation (33), turn (11), wipe (9), responsive (88). The additional studio script checked ten panel selections, export filenames, three viewport widths and closing and reopening the dialog. Adaptive graphics checks (17) passed on the development server using SwiftShader. The quality suite checks software rendering before exercising the medium profile and its downgrade. Physical devices and a hosted deployment were not tested.

The tablet grid now pairs previews from 800 to 920px. The test scripts use system temp paths. No production publication or main merge was performed.
