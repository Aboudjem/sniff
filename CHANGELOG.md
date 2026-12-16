# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.9.6] - 2026-12-16

### Fixed

- `sniff ci` no longer writes a workflow that fails in projects with no lockfile: with only `package.json` it uses `npm install` without npm caching.
  It keeps `npm ci` for lockfiles, including `npm-shrinkwrap.json`, and skips the install for static sites.
- The generated workflow pins sniff to the generating version and keys the browser cache by package
  and version. Regenerate an existing workflow with `sniff ci --force` after saving any custom steps.

## [0.9.5] - 2026-11-17

Pick your agent, and install once for all your projects. No change to how sniff walks, scans or reports.

### Changed

- **Pick your agent.** Install now opens with a row of agent badges: Claude Code, Codex, Cursor, Gemini CLI,
  GitHub Copilot and OpenCode. Each one links to its one command, marked "Tested" or "Install tested".
- **Global by default.** The skills commands use `-g` and the Claude Code MCP command uses `-s user`, so sniff
  is there in every project. Drop the flag to install for one project only.
- **Shorter explanations.** The first screen says what sniff is, when to use it and what you get in four short
  sentences. Repeated sentences lower down are gone.
- **Docs.** `docs/editors.md`, `llms.txt` and the site page show the global commands. The site page had a wrong
  `claude mcp add` line; it now matches the README.

## [0.9.4] - 2026-11-17

A clearer first screen. No change to how sniff walks, scans or reports.

### Changed

- **README first screen.** It now opens with the one line, one sentence, and three benefits with their proof.
  Then come the tools it works with, the one command, the real sample report and the one limit.
- **Plain English.** The whole README now uses common words and short sentences. Terms like MCP are explained on first use.
- **Translations.** The French, Spanish, Japanese and Chinese READMEs mirror the new English one.
- **Hero and social image.** Both now show the headline, the three benefits, the command and a map of pages
  where the walk reaches `/crash` (HTTP 500) with its two repro steps.
- **Descriptions.** The package, plugin, Gemini and MCP registry descriptions say what you get in one line.

## [0.9.3] - 2026-11-17

Sturdier first run, one set of size figures, and one finding count in every output.

### Fixed

- **Half-downloaded browser.** The setup check now tests every executable a launch runs, and
  Playwright's `INSTALLATION_COMPLETE` marker. A headless walk needs the Chromium headless shell,
  a headed one needs full Chromium. A download killed midway now gives the usual install hint (CLI)
  or `needsSetup` result (MCP). Any "Executable doesn't exist" launch error is turned into the same
  hint, naming `sniff-qa install`, never `npx playwright install`.
- **Interrupted engine install.** `<engine>.tmp-<pid>-<time>` folders were never removed. An
  install now sweeps them first when their process is gone or nothing was written for an hour.
  A folder that a running install still writes to is kept.
- **Finding counts.** The terminal said 26 and the HTML verdict and JSON said 27 for one run. Every
  output now shows the same count and says how many low-confidence findings are hidden. The JSON
  `summary` gains `shown` and `hiddenLowConfidence`; `total` still counts every finding. The HTML
  report lists hidden findings apart, after the main list, and its verdict follows `--fail-on`.
  The MCP walk result gains `shownCount`, `hiddenLowConfidence` and a `hiddenNote`.

### Changed

- **One set of sizes.** Measured on macOS arm64 with empty caches: the engine is about 180 MB to
  download and 195 MB on disk, Chromium about 260 MB and 535 MB. The CLI, `doctor`, the MCP
  `needsSetup` payload (new `downloadSizeMb`, `diskSizeMb`, `sizeNote`; `installSizeMb` is the
  download size), the README and the agent docs all read them from `src/core/sizes.ts`.
- **`sniff_install` progress.** It sends MCP progress notifications, one per progress line, when the
  client passes a progress token, and its description states the download size. The browser
  download no longer blocks the server while it runs.
- **`sniff ci` workflow.** The generated file now has a commented `Start the app` step and a
  `--url` example, and says that without them a run only reads the source.

## [0.9.2] - 2026-11-17

A clearer first screen and truer wording. No behaviour change: the code is the same as 0.9.1.

### Changed

- **README first screen.** It now opens with the outcome, the command and the real report. Under
  the report, a short `Why use it` block gives three benefits, each with its proof. The limit sits
  next to the promise: a walk submits real forms, so use a dev or staging app.
- **Listing descriptions.** The plugin, npm, Gemini and MCP registry descriptions are now one plain
  sentence instead of a feature list.
- **Truer wording.** The README no longer says every finding has a screenshot. On the fixture, 23 of
  27 findings have one, and source-scan findings have no route. The first-run size is now measured:
  on a Mac, `npx sniff-qa install` left 193 MB of engine and 528 MB of Chromium on disk.
- **Translations, hero banners, social preview, `llms.txt`, `AGENTS.md` and the Pages site** carry
  the same one-liner.

## [0.9.1] - 2026-11-17

The MCP server now connects on a new machine's first start.

### Fixed

- **First start of the MCP server.** `npx -y sniff-qa --mcp` had to download about 250 MB of
  dependencies before it could answer the handshake. On a cold machine that took 23 to 92 s, past
  Claude Code's 30 s connect timeout, and a killed download could leave a broken npx cache. Two
  changes fix it. The browser engine (Playwright, axe-core for Playwright, Lighthouse,
  chrome-launcher) is no longer an npm dependency: sniff downloads it on first use. The other
  runtime dependencies are bundled into `dist/`, so the package depends on `zod` alone. The first
  start now downloads two small packages. `npm run cold-start` re-measures it.
- **Licenses of bundled code.** `THIRD-PARTY-NOTICES.md` ships in the package with the license
  text of every bundled package.
- **No "packages it lists are not installed" note in `claude plugin list`.** Claude Code installs
  a plugin's npm dependencies when it caches the plugin. The old dependency tree was too large for
  that step; the new one installs in seconds.
- `--help` printed the `--fail-on` default twice.

### Added

- **`sniff install [browsers...]`** downloads the browser engine (about 200 MB, once per sniff
  version, into `~/.cache/sniff-qa/engine/<version>`) and Chromium, so the first walk starts at
  once. `--with-deps` also installs the Linux system libraries; `--deps-only` installs only those.
  `SNIFF_ENGINE_DIR` moves the engine folder.
- The first CLI walk still downloads everything it needs by itself, with progress on stderr.
- The `sniff_install` MCP tool now downloads the engine too. Browser tools still answer
  `needsSetup: playwright-browsers` until it has run, so no tool call blocks on a silent download.
- `sniff doctor` says where the engine loads from, or that it is not downloaded yet.

### Changed

- Install hints say `npx -y sniff-qa@<version> install <browser>` instead of
  `npx playwright install <browser>`, which could fetch a Playwright that does not match sniff's.
- `sniff ci` writes a workflow that runs `sniff-qa install --with-deps chromium` and caches
  `~/.cache/sniff-qa` next to the Playwright browsers.
- A project that installs `playwright` or `lighthouse` itself keeps using its own copy.

## [0.9.0] - 2026-11-17

Every report now opens with the answer. The first walk on a new machine works.

### Changed

- **Verdict first.** The terminal report, the HTML report and the MCP walk result now open with a
  `PASS` or `FAIL` line and the three findings to fix first. The detail follows. In the
  terminal the verdict follows the real exit decision, so `--fail-on` and `assert` budgets show in it.
- **Shorter report lines.** Screenshot paths print relative to the folder you ran sniff in.
- **Help that starts with the commands people type,** and the exit codes.
- **Pinned launchers.** `.mcp.json` and the plugin manifests run `sniff-qa@0.9.0`, so every plugin
  user runs the same code.
- `npm test` runs the suite once (`vitest run`). Watch mode moved to `npm run test:watch`.

### Fixed

- **The first walk no longer crashes when Chromium was never downloaded.** The browser check
  tested a path Playwright returns even when the file is absent. It now tests the file, so sniff
  downloads the browser. `sniff doctor` reports the browser correctly too.
- The browser download prints to stderr, so `--json` output stays parseable.
- `npm audit --omit=dev` reports 0 vulnerabilities after a lockfile refresh.

### Added

- `server.json` lists the npm package, so MCP registry clients can install sniff.
  The release workflow now publishes to the registry.
- `gemini-extension.json` for the Gemini CLI.
- `npm run proof` re-prints the fixture score the README quotes.
- A test keeps the version equal across every manifest and checks the README names each MCP tool.
- `.claude-plugin/icon.png`, so `claude plugin validate --strict` passes. The contributor notes moved
  from `CLAUDE.md` to `.claude/CLAUDE.md`, which Claude Code still loads, so the plugin root holds
  no file the plugin loader ignores.

## [0.8.1] - 2026-09-03

A motion identity, and the literal synthwave scenery removed. No behaviour changes.

### Changed

- **Every asset is rebuilt around one principle:** the whole mark is drawn once as a muted track,
  and a single bright element travels over it, so no frame of the loop is an incomplete logo and
  the reduced-motion resting frame is the finished mark. This plugin's motion is
  a loupe scanning a field of code, with the line under the lens lit and one flaw flaring.
- **The scenery is gone.** No sun disc, no horizon line, no perspective grid and no band cuts in
  any tracked SVG. The palette, the soft dual-tone wash, the restrained glow and the mono eyebrows
  stay.
- **Zero SMIL.** Every animation is now CSS, gradient colour drift included, so the
  `prefers-reduced-motion` guard reaches all of it. Verified by phase offset in a single page load,
  not by two renders at different virtual-time budgets, which gives a false negative.
- **More vibrant, still readable.** The ground is lifted off near-black and tinted with this
  plugin's own hue, every gradient drifts between two accents, and every text fill was re-measured
  against the ground it actually ships on. Tightest pair in this repo: 4.61:1.

### Added

- `.github/assets/logo-mark-animated.svg` and `.github/assets/logo-mark-animated-light.svg`, a 256x256 animated mark on a
  rounded tile, under 6 KB each, with dark and light variants.
- `logo-mark.png`, `logo-mark-512.png` and `social-preview.png` are now headless-Chrome renders of
  the mark's reduced-motion resting frame, so the raster is reproducible from the vector by one
  command and cannot drift from it.

## [0.8.0] - 2026-09-02

Three capability additions (MCP tool gating, authenticated walks, assertion budgets), a Neon Noir
visual identity, a rewritten README with four refreshed translations, and an installer that
delegates to the Vercel skills CLI. The scanner's findings and their wording are unchanged.

### Added

- **`--caps` for the MCP server.** Five capabilities (`scan`, `walk`, `discover`, `report`,
  `install`) narrow the registered tool set and the unified `sniff` tool's `mode` enum. The default
  grants all five, so an existing config keeps its exact tool list and registration order. Unknown or
  empty lists exit 1 on stderr. Logic lives in `src/mcp/caps.ts`; 14 tests, three of which drive a
  real MCP client over `InMemoryTransport` and assert the actual `tools/list` result.
- **`--storage-state <path>` for walking a logged-in app.** Threaded through `browserConfigSchema`,
  the CLI flag, both crawl contexts, `BrowserRunner`, and the MCP walk. Cookie values, localStorage
  values, JSON string leaves inside them, indexedDB strings, percent-encoded forms, and
  `Authorization` header values are redacted from progress output, screenshot filenames, the returned
  report, `saveResults`, and `saveReport`. Screenshot pixels are out of scope and stay unredacted.
  21 tests, including one that plants four tokens across a report and asserts each appears zero times
  in the written HTML and JSON.
- **An `assert` block in `sniff.config`.** `maxCritical`, `maxHigh`, `maxMedium`, `maxLow`,
  `maxInfo`, and `maxTotal` cap findings by severity. Additive only: it can turn a pass into a
  failure, never the reverse, and an absent block behaves exactly as before. Enforced on the command
  line by the walk, the public `sniff scan`, the browser mode, and discovery. 31 tests.
- **Neon Noir visual identity.** New `hero-dark.svg` and `hero-light.svg` for the README first
  screen, `logo-mark.png` and `logo-mark-512.png` as a square mark, and a rebuilt 1280x640
  `social-preview.png`. `demo.svg`, `features-dark.svg`, `features-light.svg`, `how-it-works.svg`,
  `logo-dark.svg`, `logo-light.svg`, and `social-preview.svg` were rebuilt in the new palette.
- **New docs**: `docs/editors.md`, `docs/authenticated-walks.md`, `docs/assert-budgets.md`,
  `docs/comparison.md`, and `docs/faq.md`.

### Changed

- **`install.sh` delegates to the Vercel skills CLI** by default
  (`npx --yes skills@1.5.23 add Aboudjem/sniff -a <agent> -y`). All 13 platform ids map to agent
  codes that exist in the live supported-agents table, which also corrects four skills directories
  the hand-maintained table had wrong. The clone-and-symlink path stays reachable as `--legacy` and
  is selected automatically when `npx` is missing. `--update`, `--uninstall`, and `--no-mcp` work on
  both paths.
- **README rewritten** from 452 lines to 180, to the plugin skeleton: one install block above the
  first heading, one editor table in place of an eight-row matrix and seven per-editor `<details>`
  blocks, and every image path absolute so it renders on npmjs.com. The comparison table, the metrics
  history, and the long FAQ moved to `docs/comparison.md` and `docs/faq.md`.
- **All four translations** (`READMEs/zh-CN.md`, `ja.md`, `es.md`, `fr.md`) rewritten from the new
  English source.
- **Plugin manifests** (`.claude-plugin`, `.cursor-plugin`, `.copilot-plugin`), `server.json`,
  `package.json`, and `package-lock.json` all moved to 0.8.0 together. Previously `package.json` and
  `server.json` sat at 0.7.1 while the three manifests read 0.7.0.
- **`skills/sniff-fix/SKILL.md` and `skills/sniff-report/SKILL.md`** now say in their bodies that
  they are invoked by the `sniff` skill's own flow, that `user-invocable: false` is honored only by
  Claude Code, and that other agents may surface them as standalone commands.

### Removed

- `.github/assets/sniff-diagram.svg`. `how-it-works.svg` draws the same five-step flow, and its name
  was dropped from the copy loop in `.github/workflows/deploy-pages.yml`.
- The Star History block, the three social badges, and the built-on credit list from the README
  footer.

### Fixed

- `READMEs/fr.md`: the French translation carried injected placeholder text and a corrupted install
  command from an earlier machine-translation pass. All four translations are now generated from the
  current English README, with code blocks, asset URLs, and commands verbatim.
- Em-dashes removed from `package.json`, `src/mcp/server.ts`, `src/mcp/handlers.ts`,
  `src/cli/index.ts`, `src/cli/commands/crawl-command.ts`, `src/cli/commands/discover.ts`, and
  `src/report/model.ts`.

## [0.7.0] - 2026-05-29

Portability and discoverability layer: a multi-CLI installer, auto-discovery manifests, a GitHub Pages demo, and localized READMEs, on top of the earlier documentation polish. No change to the scanner engine or its findings.

### Added

- Multi-CLI installer: `install.sh` and `install.ps1` symlink the `/sniff`, `/sniff-fix`, and `/sniff-report` skills into a target CLI's skills directory, with `--update` and `--uninstall` and a one-line curl install. The MCP server stays the universal fallback.
- Auto-discovery manifests: `.cursor-plugin/plugin.json` and `.copilot-plugin/plugin.json`, mirroring `.claude-plugin/plugin.json`.
- GitHub Pages demo: `site/index.html` plus `.github/workflows/deploy-pages.yml`, reusing the existing demo assets and a sample report.
- README: a language-switcher row, a multi-platform install matrix with a one-line curl, an npm downloads badge, and a Star History chart.
- Localized READMEs under `READMEs/` for zh-CN, ja, es, and fr (machine-assisted; English stays the source of truth).
- Demo video: `.github/assets/demo.gif` (hero) plus an `.mp4` and an embed guide.

### Changed

- Rebuilt the features and hero SVGs around the flow-walk model, and removed emoji from them.
- Named the slash commands and MCP tools in the README.

### Removed

- Stale pre-0.6.0 SVG assets and the internal rebuild docs.

### Fixed

- `.github/FUNDING.yml`: corrected the GitHub Sponsors handle to `Aboudjem` (the previous value did not resolve).
- Animated SVGs now respect `prefers-reduced-motion`.
- Removed sentence-break em-dashes from the docs.

## [0.6.1] - 2026-05-28

Alignment release: no behaviour changes. Fixes the release pipeline so future tags can publish to npm,
updates stale copy across assets and docs to reflect the v0.6.0 flow-walk model, and adds 10x
marketplace cross-links.

### Fixed

- `release.yml`: added `npx playwright install --with-deps chromium` before the Test step so the
  real-browser fixture gate no longer blocks the publish job (root cause of npm being stuck at 0.5.2).
- Logo SVGs (`logo-light.svg`, `logo-dark.svg`): replaced stale "eight checks" tagline with
  "walks your app · finds real bugs · zero config · no api key".
- `social-preview.svg`: updated from `v0.4.0` / "374 tests pass" / old multi-scanner copy to
  `v0.6.1` / "441 tests pass" / flow-walk description.
- `description.txt`: rewrote recommended GitHub About from old multi-scanner model to flow-walk model.
- Pipeline SVGs: updated title from "8 Checks in One Command" to "Autonomous Flow-Walk QA Pipeline".
- Report SVGs + HTML preview + `src/report/template.html`: updated version labels from `v0.2.0`/`v0.2.1`
  to `v0.6.1`; updated `[source]` labels to `[walk]`.
- Architecture SVGs: updated MCP tool names from `sniff_scan / sniff_run / sniff_report` to unified
  `sniff tool (mode: walk | scan | report)`; renamed "Source Scanner" block to "Flow-Walk Engine".
- `modes.svg`: updated "source scan" label to "sniff scan".
- `bug_report.yml`: updated version placeholder from `0.5.2` to `0.6.1`.
- `feature_request.yml`: replaced old scanner taxonomy with current flow-walk / sniff-scan options.
- `CLAUDE.md`: updated project description from old source-scan model to flow-walk model.
- `docs/VIDEO-PLAN.md`: replaced "Eight checks" script lines with flow-walk wording.
- `.claude/skills/sniff-scan.md`, `sniff-fix.md`, `sniff-report.md`: aligned to unified `sniff` tool
  (mode: walk/scan/report); legacy tool names kept as fallback references only.
- `llms.txt`: added 10x marketplace install path and "part of the 10x marketplace" line.
- `AGENTS.md`: added 10x marketplace section.

## [0.6.0] - 2026-05-29

This release rebuilds Sniff around an autonomous **flow-walk** engine that drives your running app in a real headless browser and reports what is actually broken, with reproduction proof on every finding. The flow-walk is now the default; the old source-code regex scan moves to an explicit `sniff scan` subcommand.

### Added

- **Flow-walk engine (now the default)**: `sniff` auto-detects your running dev server and walks its real user flows in a headless browser, falling back to a source scan with clear guidance when no app is running. Point it at any URL with `sniff --url <url>`.
- **12 issue classes detected during the walk**: broken pages/routes (4xx/5xx, blank renders, crash screens), broken links (internal + external), console errors / uncaught exceptions / failed network requests, empty data + placeholder/fake data, broken forms (dead submit buttons, validation that never fires), state-loss on back navigation, flow regressions / dead-ends, bad loading states + missing error states, broken async outcomes (flagged "needs out-of-band verification"), responsive issues (overflow, tiny tap targets), accessibility (via axe-core), and unclear/buried primary actions.
- **Reproduction proof on every finding**: exact route, ordered steps, a screenshot, and the console/network excerpt, plus a severity, a confidence level (confirmed / likely / uncertain), and a suggested fix. A finding without reproduction proof is not a finding.
- **`walk` MCP mode** on the unified `sniff` tool (recommended), alongside `scan` (source only) and `report` (last results). Auto-detects the dev server when `baseUrl` is omitted, so "scan this project for bugs" / "walk my app" works out of the box.
- **`sniff scan` subcommand**: source-only scan with no browser (placeholder/TODO/console.log/dead links and more).
- **Self-contained HTML report** via `--report`, written to `sniff-reports/sniff-report.html`.
- **`--all` flag** to surface low-confidence (uncertain) findings, which are hidden by default.
- **Planted-bug fixture + regression gate**: 21 planted bugs across all 12 issue classes plus a clean control page, with a scorer at `sniff-tests/`, locked in as a regression test.

### Changed

- **Default behavior**: `sniff` now performs the autonomous flow-walk instead of a source-code regex scan. The source scan is still available as `sniff scan`.
- **Responsive pass** runs a 375px mobile viewport by default; skip it with `--no-mobile`.
- **Noise filtering**: a first-party noise filter drops favicons, analytics, HMR, expected-auth, and engine-abort noise so the report stays high-signal; broken pages are reported once rather than re-flagged.
- **Confidence model**: uncertain findings are suppressed by default and axe-core (zero-false-positive by design) backs the accessibility findings.

### Fixed

- **`discover --url` crash**: the flow-walker entry point no longer crashes when given a URL; it is now the supported default path.

### Proof

- Measured on the planted-bug fixture (21 bugs across all 12 classes + a clean control page): the previous engine found 9/21 (43%) at ~13% precision with 125 false positives and its flagship command crashed. The new engine finds **21/21 (100%) at 100% precision with 0 false positives** and reports 0 findings on the clean page. The full suite is 441 tests.

## [0.5.2] - 2026-05-06

### Fixed

- Added a `sniff-qa` npm binary alias while keeping the installed `sniff` binary, so `npx sniff-qa` resolves correctly from the npm registry.

## [0.5.1] - 2026-05-06

### Added

- Agent-agnostic AI provider selection with deterministic `ai.provider: "none"` as the default and optional `codex-cli`, `claude-code`, `anthropic-api`, `openai-api`, `gemini-cli`, and `ollama` providers.
- Multi-browser config via `browser.projects` with Chromium as the default and Firefox/WebKit opt-in.
- `sniff_install` MCP support for requested Playwright browser projects.
- Test typechecking through `tsconfig.test.json`.

### Changed

- Browser runtime console/network hook findings now flow into normal results, reports, persistence, MCP responses, and exit codes.
- MCP `sniff({ mode: "run" })` now uses the shared source + browser path instead of a browser-only root route.
- Browser audits use the current repo analysis routes before falling back to `/`, avoiding stale `.sniff/last-results.json` route reuse.
- Scanner crashes now produce high-severity `scanner-error/*` findings instead of silent metadata-only errors.
- Dead-link scanning now ignores code files by default and requires `deadLinks.scanCode: true` for JSX/TSX/JS/TS extraction.
- `--explore` is now opt-in so default CLI scans remain deterministic and local.
- README assets now use absolute GitHub URLs so npm rendering works.

### Fixed

- `BrowserRunner` now receives the target `rootDir`, so reports and visual baselines are written for the scanned project instead of the caller process.
- Accessibility, visual, performance, and e2e scanners now honor `config.scanners` and their enabled flags consistently.
- CI workflow generation now uploads `.sniff/reports/` and uses `npx sniff-qa --ci --format html,json,junit`.

## [0.4.0] - 2026-04-17

### Added

- **Autonomous E2E discovery** (`sniff discover`): scans source (Prisma, Drizzle, TypeORM, Zod, GraphQL, OpenAPI, TS types), classifies the app into one of 10 types, generates happy-path journeys with personas, enumerates edge variants (invalid email, XSS, payment declined, empty cart, offline, slow network, and more), drives them through Playwright, and writes HTML/JSON/JUnit reports
- **Scenario persistence** at `sniff-scenarios/_generated/<app-type>/<journey>.<variant>.scenario.md` with JSON frontmatter, hash-tracked to protect hand-edits; `custom/` directory for user-authored scenarios
- **Regenerate semantics**: `--regenerate`, `--regenerate-only`, `--force-regenerate` flags; non-interactive runs default to keeping hand-edits
- **Realism profiles** (`robot`, `careful-user`, `casual-user`, `frustrated-user`, `power-user`) with seeded RNG and `--seed <n>` for replay
- **Real-world variant caps** (3 per scenario, 40 per run, both configurable) surface the most informative edge variants first
- **Production-URL safety banner**: 5-second non-blocking countdown before running against a non-localhost URL
- **Flakiness quarantine** for discovery scenarios using the existing quarantine engine
- **LLM polish via Claude Code CLI**: optional tie-break for close-call app-type classifications, cached under `.sniff/discover/cache/`; falls back to deterministic classification if the CLI is unavailable or `--no-llm` is set
- **`sniff_discover` MCP tool**: returns compact summary (top app type, stats, failures) so AI editors can drive discovery
- **Doctor awareness** of `sniff-scenarios/` baselines

### Changed

- `sniff doctor` now also reports on discovery baselines

## [0.2.0] - 2026-04-16

### Added

- **Dead link checker** validates internal file references, external URLs (HTTP HEAD with retry/timeout), and anchor links across .md, .html, .jsx, .tsx, .vue, .svelte, and .astro files
- **API endpoint discovery** auto-detects routes from Express, Fastify, Hono, Next.js (App + Pages Router), SvelteKit, tRPC, and GraphQL schema definitions
- **API endpoint issue detection** flags missing error handling, input validation, auth middleware, and hardcoded secrets in route handlers
- **Cross-reference engine** correlates source code findings with browser runtime evidence (5 strategies: broken imports to 404s, console.log to runtime output, hardcoded URLs to network requests, a11y issues to axe violations, placeholders to visible text)
- **Corroborated findings** with bumped severity and confidence tags when issues are confirmed in both source and browser layers
- **Pipeline SVG diagrams** (light/dark) showing the full 8-check pipeline
- **Architecture SVG diagrams** (light/dark) showing all system components
- **Report example SVG** (light/dark) showing styled terminal output
- **Dead link config** section in `sniff.config.ts` (checkExternal, timeout, retries, ignorePatterns, maxConcurrent)
- **API endpoints config** section in `sniff.config.ts` (checkErrorHandling, checkValidation, checkAuth, checkSecrets, frameworks filter)

### Changed

- README updated to document all 8 checks with detailed examples, source rule reference table, cross-reference examples, and expanded config reference
- "Five checks" updated to "Eight checks" across all documentation
- Comparison table expanded with dead link checking, API endpoint discovery, and cross-reference engine rows

## [0.1.0] - 2026-04-16

### Added

- **Source scanner** with AST and regex rules for debugger statements, placeholder text, hardcoded URLs, broken imports, TODO/FIXME tags
- **Accessibility scanner** powered by axe-core for WCAG 2.x violations with fix guidance
- **Visual regression scanner** using pixelmatch for pixel level diffing with baseline tracking
- **Performance scanner** using Lighthouse for LCP, FCP, TTI budget enforcement
- **AI explorer** that roams your app, fills forms with adversarial inputs (XSS, SQL injection, Unicode), and reports crashes
- **Three modes**: quick scan (source only), full audit (all 5 checks), CI mode (deterministic)
- **MCP server** for native AI editor integration (Claude Code, Cursor, Windsurf, VS Code + Cline)
- **Flakiness quarantine** for stable CI pipelines
- **HTML, JSON, and JUnit report** generation
- **Zero config** operation with framework auto detection
- **CLI** with `npx sniff-qa` entry point
