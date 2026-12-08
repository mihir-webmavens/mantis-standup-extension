# Tests

```sh
npm test                 # everything (~20 s)
npm run test:unit        # background.js only, no browser needed (< 1 s)
npm run test:ui          # Mantis panels (content.js) in headless Chrome
npm run test:extension   # the real extension loaded in Chromium
```

Node 22+ and no npm packages: the tests use `node:test` and drive the browser
over the DevTools protocol (`helpers/browser.mjs`).

| Folder | What it covers | How |
| --- | --- | --- |
| `unit/` | Reading/saving the standup site's pages, badge, EOD reminder, shortcut routing; MantisAI relay, system prompt and setup errors; EOD from commits (matching, only empty EODs, schedule) | `background.js` runs in a Node `vm` with a fake `chrome` API (ports and native messaging included) and a fake standup server (`helpers/background.mjs`) |
| `unit/insights.test.mjs` | Ticket digest (active/stale/testing split, schedule, notification, errors) and time tracker (per ticket / host, focus, idle takeback, gaps, midnight split, permissions, pruning) | `background.js` in the same vm, with a fake clock and fake tabs / windows / idle |
| `unit/native-host.test.mjs` | The MantisAI helper: message framing, streaming, resume, locked-down CLI flags, errors, Stop; `git log` of the day and the tool-less summary for EOD from commits; the ticket digest's gate and its every-page check | `native-host/mantis-ai-host.mjs` as a real process, with `fixtures/fake-claude.mjs` standing in for the Claude CLI |
| `ui/` | Standup/EOD panels: Esc and focus, saving, Est Time, priority, duplicate notice, EOD-only pages; MantisAI panel: header button, streaming Markdown, Stop, errors, history; My Work calm empty state: replaces the plain box, new message per reload, survives redraws | `content.js`, `mantis-ai.js` and `my-work-empty.js` on a stand-in Mantis page (`ui/harness.html`) with a fake background and helper |
| `extension/` | Toolbar popup (Add Standup, EOD tab, style picker, reminder, shortcuts list, Header tab hiding/reordering Mantis header tabs, Mantis looks incl. the Kinetic motion look and its playground (bugs, secrets, stats, random events and discoveries): popup picker, gallery page, restyling open tabs, no flash on load), shortcuts opening panels; ticket digest and time tracker switches; the Insights page | The unpacked extension in Chromium; the service worker's requests are answered by the same fake standup server |

`fixtures/edit-standups.html` is a sanitized copy of the real EOD page
(`/admin/standups/edit-standups`). If the standup site changes its markup,
update the fixture from the real page (keeping made-up values) and rerun.

## Browsers

- `ui/` uses `CHROME_PATH`, else any Chrome/Chromium it finds.
- `extension/` needs a Chromium that still accepts `--load-extension`
  (Google Chrome 137+ does not): `CHROMIUM_PATH`, else Playwright's Chromium
  (`npx playwright install chromium`) or a distro `chromium`.

Without a suitable browser those suites are skipped, not failed.
