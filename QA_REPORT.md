# Final QA report — irrigation-diverter-final

Scope: production build (`npm run build`, served with `next start`) tested in headless Chromium with Playwright.
Viewports: desktop 1440×900, tablet 820×1180, mobile 390×844 (touch emulation).

## Result: 39 / 39 automated checks passed. Console errors/warnings: 0.

### Build
- `npm install` and `npm run build` succeed from the extracted ZIP. No warnings. Routes: `/`, `/system-overview`, `/dashboard`, `/components`, `/about`, `/_not-found`. All return 200 (unknown routes return 404).

### Navigation (desktop and mobile)
- Home, System Overview, Dashboard, Components, About each open the correct page and heading.
- Landing buttons "Explore System" and "Open Dashboard" go to the right pages.
- Mobile: desktop menu hidden, hamburger opens the menu, links navigate.

### Dashboard
- Chart is populated on first open (about 40 seeded points); H1 value changes over time (live simulation).
- Pause/Resume toggles.
- DEMO MODE label is in the server-rendered HTML and visible at the start and end of the run.
- Threshold validation: HMin ≥ HMax is rejected with a message and does not change the decision.
- Threshold effects on decision (verified in the UI):
  - H1 Min = 999 → K3 active, command B.
  - H1 Min 0, HMin 100, HMax 200 → K1 active, command A, actual position A after limit confirmation, log entry "Limit switch confirmed".
  - HMax = 0.5 → K2 active.

### Control rules and faults
- K1–K4 also checked as pure logic (node, outside the UI): K1 → A; K2 → B; K3 → B; K4 holds the previous command; K5 on invalid sensor. Boundary H2 = HMin → K1; H2 = HMax → K2.
- K5, invalid sensor (simulated): alert shown, K5 badge active, message says the stop is simulation only; "Clear fault" removes it.
- K5, unconfirmed position (simulated): after 3 ticks without confirmation, fault alert "Limit switch not confirmed within timeout"; cleared by "Clear fault".

### Content
- System Overview: all required labels present (inlet, H1, ESP32, diverter, Position A rice field, Position B bypass, H2, actuator, limit switches).
- Components: all six groups present.
- About: both team members and NRPs present.

### Responsiveness
- No horizontal page overflow on mobile dashboard, mobile System Overview, or tablet dashboard.
- The schematic is wrapped in a horizontal scroll container on small screens so its labels stay readable.

## Defects found during QA and fixed
1. **Navigation and status badges unstyled in production.** Tailwind did not scan `components/`, so the responsive nav and the badges lost their classes. Both menus showed at once on mobile. Fixed in `tailwind.config.js`. Found by the mobile test.
2. **DEMO MODE missing from the server HTML of `/dashboard`.** The dashboard rendered only "Loading" until JavaScript ran. Fixed by rendering the DEMO MODE badge in the initial shell.
3. **Schematic label overlaps.** "Position A", "Plate", "LS A", "Pivot" and "H2" overlapped signal lines and each other. Repositioned; H2 now sits inside its marker.
4. **Background showed white below part of the page** in full-page screenshots, which made light text unreadable. Added a solid background color behind the gradient.
5. **Clear fault could leave the actuator state inconsistent.** Clearing now re-attempts the move, so the next tick confirms or faults again instead of assuming the position.

## Limits of this check
- Browser: Chromium only. Safari and Firefox were not tested.
- Viewports were emulated, not physical devices.
- Visual review by eye: System Overview (desktop) and Dashboard (mobile) only. Components, About, Home and tablet layouts were checked by automated tests, not visually.
- Development mode (`npm run dev`) was not tested. React warnings that appear only in dev mode may exist.
- Deployment to Vercel was not performed (no access to a Vercel account from this environment).
- Hardware: none. All data and actuator behavior are simulated, as the proposal's demo phase requires.

## Proposal check (design vs. proposal)
- H1 sits in the inlet channel upstream of the diverter; H2 sits in the rice field. Water enters from the inlet, branches at the diverter, and goes to A (rice field) or B (bypass). Directions match proposal section 2.1 and 2.4.
- Control rules K1–K5 match the table in section 4.2. In code the order is H1 < H1 Min (K3) first, then H2 ≥ HMax (K2). Both lead to Position B, so the outcome is the same regardless of order.
- Limit switch placement is simplified in the schematic (the wiring is drawn as a note, and LS B's position is schematic only). This is labelled on the page.
- Threshold values are demo placeholders and are not calibrated values.
