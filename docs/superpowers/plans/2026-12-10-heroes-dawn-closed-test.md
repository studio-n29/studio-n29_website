# Heroes Dawn closed-test page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Android Alpha e-mail form with a dedicated page `heroes-dawn-test.html` where anyone joins the Google Play closed test in two clicks (Google Group, then Play opt-in link), and point the Heroes Dawn page and the home page at it.

**Architecture:** Same static generator as the rest of the site: a page module in `tools/lib/pages/`, registered in `tools/build.mjs` and `tools/check.mjs`, with FR/EN keys in `i18n/*.studio.json`. The two external links live in one constant `TEST` in `tools/lib/data.mjs`; empty links render a disabled "opening soon" state so no dead link is published. The old form section (`alphaSection`) becomes a short call-to-action block that keeps `id="alpha"` so existing anchors keep working.

**Tech Stack:** Node ESM generator (`npm run build`, `npm run check`), plain CSS in `css/studio.css`, test script run with `node`.

**Spec:** `docs/superpowers/specs/2026-12-10-heroes-dawn-closed-test-design.md`

## Global Constraints

- Android only, Google account required, no personal data collected or stored by the site for this test.
- Page URL: `heroes-dawn-test.html`. Google Play requirement quoted on the page: testers stay opted in for 14 days in a row; the goal is at least 12 testers.
- Both languages: every new key exists in `i18n/en.studio.json` and `i18n/fr.studio.json`; FR is swapped in by `js/i18n.js` via `data-i18n`.
- Links come only from `TEST = { group, optin }`; both start as `""` (the user supplies them later). Never invent a Google URL.
- The Supabase table `site_alpha_signups` and its data are not touched.
- Do not commit the unrelated untracked files (`mariage-x7q4k9/`, `docs/superpowers/*n29-hq-socle*`).

## Review Focus

- Only one link filled (group but not opt-in, or the reverse): the page must not show a working step 2 that depends on a missing step 1; each button is disabled independently and says "opening soon".
- Links filled with non-https or whitespace-only values: treated as not set (disabled), never rendered as a link.
- Old anchors still in use: `heroes-dawn.html#alpha` (home banner) and the `sub.alpha` entry in the Heroes Dawn sub-nav must still resolve to a section with `id="alpha"`.
- No leftover reference to the removed form: no `alpha-form`, `js/alpha.js`, `site_alpha_signups` key or Supabase key in any generated page or script, and `npm run check` finds no broken i18n key.
- English page: the same structure and no French text in the pre-rendered HTML.

---

### Task 1: The closed-test page

**Files:**
- Modify: `tools/lib/data.mjs` (add `TEST`, `testLink`)
- Create: `tools/lib/pages/closed-test.mjs`
- Modify: `tools/build.mjs` (render + sitemap), `tools/check.mjs` (page list)
- Modify: `i18n/en.studio.json`, `i18n/fr.studio.json` (new `test.*` keys, `page.test.title`, `page.test.desc`)
- Modify: `css/studio.css` (`.test-steps`, `.test-step`, `.btn[aria-disabled="true"]`)
- Test: `tools/test-closedtest.mjs`

**Interfaces:**
- Produces: `export const TEST = { group: "", optin: "" }` and `export const testLink = (url) => string | null` in `data.mjs` (returns the trimmed URL only if it starts with `https://`, else `null`); `export const render = () => string` in `closed-test.mjs`, writing a full document like the other pages (`head`, `header`, `footer`, `scripts` from `layout.mjs`).

- [ ] **Step 1: Write the failing tests in `tools/test-closedtest.mjs`**

Same `t(name, fn)` harness as `tools/test-play.mjs` (import `assert`, `readFileSync`, `ROOT`, `en`, `fr`). Tests, names and assertions:
  - `testLink: only https URLs are kept`: `testLink("https://groups.google.com/g/x")` equals that string; `testLink("")`, `testLink("   ")`, `testLink("http://x")`, `testLink("javascript:alert(1)")` are `null`.
  - `i18n keys exist in en and fr`: for each of `page.test.title, page.test.desc, test.eyebrow, test.title, test.lead, test.step1.title, test.step1.text, test.step1.btn, test.step2.title, test.step2.text, test.step2.btn, test.step3.title, test.step3.text, test.soon, test.note, test.back, test.cta.title, test.cta.text, test.cta.btn`.
  - `page renders three steps, disabled buttons when links are empty` (reads built `heroes-dawn-test.html` with `TEST` empty): includes `data-i18n="test.soon"`, includes `aria-disabled="true"`, has no `href="https://groups.google.com` and no `href="https://play.google.com`.
  - `buttons become links independently` (call `render` with an override: `render({ group: "https://groups.google.com/g/n29-test", optin: "" })`): contains that href exactly once and still contains `aria-disabled="true"` for step 2.
  - `sitemap lists the page`: `sitemap.xml` includes `heroes-dawn-test.html`.

- [ ] **Step 2: Run `node tools/test-closedtest.mjs` and confirm it fails** (missing exports / file).

- [ ] **Step 3: Implement**
  - `TEST` and `testLink` in `data.mjs`.
  - `render = (links = TEST) => string` in `closed-test.mjs`: hero with eyebrow/title/lead, three numbered steps (`.test-steps` > `.test-step`), step 1 and 2 each a button `<a class="btn btn--solid" href target="_blank" rel="noopener">` when `testLink(links.x)` is set, else `<a class="btn btn--solid" aria-disabled="true" tabindex="-1"><span data-i18n="test.soon">…</span></a>` with no `href`; step 3 is text only (install, keep installed 14 days); a note (Android only, Google account, no data collected by the site); a back link to `heroes-dawn.html`. All strings through `t()`/`tx()` with `data-i18n`.
  - `build.mjs`: `out("heroes-dawn-test.html", closedTest.render());` and add `"heroes-dawn-test.html"` to the sitemap list. `check.mjs`: add it to `pages`.
  - i18n keys in both files (FR primary wording: "Rejoindre le test de Heroes Dawn", step 1 "Rejoignez le groupe", step 2 "Devenez testeur", step 3 "Installez et gardez l'application 14 jours"; EN equivalents).
  - CSS: steps as a numbered column list, disabled button at reduced opacity with `pointer-events: none`.

- [ ] **Step 4: Run `npm run build && node tools/test-closedtest.mjs`** — all pass; `npm run check` shows only the known `hd-legal-4f7a2c91e6b3` protected-path problem.

- [ ] **Step 5: Commit** `feat: page d'inscription au test ferme de Heroes Dawn` (stage only this task's files).

### Task 2: Replace the Alpha form with a call to action

**Files:**
- Modify: `tools/lib/sections.mjs` (`alphaSection` → call to action, keeps `id="alpha"`, links to `heroes-dawn-test.html`; remove `ALPHA` import if unused)
- Modify: `tools/lib/pages/heroes-dawn.mjs`, `tools/lib/pages/home.mjs` (drop `alpha: true` script option, pass the right prefix to the link)
- Modify: `tools/lib/layout.mjs` (remove the `alpha` option and `js/alpha.js` include)
- Modify: `tools/lib/data.mjs` (remove `ALPHA`)
- Delete: `js/alpha.js`
- Modify: `css/studio.css` (remove `.alpha-form`, `.alpha-done`, `.alpha-check` rules; keep `.alpha-box`, `.btn--alpha`, `.section--alpha` used by the call to action)
- Modify: `i18n/en.studio.json`, `i18n/fr.studio.json` (remove `alpha.email`, `alpha.placeholder`, `alpha.consent`, `alpha.submit`, `alpha.sending`, `alpha.ok`, `alpha.bad`, `alpha.noconsent`, `alpha.err`, `alpha.privacy`, `alpha.done.*`, `alpha.again`; reword `alpha.eyebrow`, `alpha.title`, `alpha.lead`, `alpha.note`, `alpha.cta` for the test)
- Modify: `README.md` (replace the "Inscriptions à l'Alpha Android" section: how to set `TEST` links and the Google Group + Play Console steps; note that the old Supabase table is unused and kept)
- Test: `tools/test-closedtest.mjs` (add tests)

**Interfaces:**
- Consumes: page URL `heroes-dawn-test.html` from Task 1.
- Produces: `alphaSection({ spotlight, prefix })` still exported from `sections.mjs` with the same name, so `heroes-dawn.mjs` and `home.mjs` keep calling it.

- [ ] **Step 1: Add failing tests to `tools/test-closedtest.mjs`**
  - `heroes page and home link to the test page and keep #alpha`: both `heroes-dawn.html` and `index.html` contain `id="alpha"` and `href="heroes-dawn-test.html"`; the home hero banner link still targets `heroes-dawn.html#alpha`.
  - `the old form is gone`: none of `heroes-dawn.html`, `index.html` contains `alpha-form`, `js/alpha.js`, `site_alpha_signups`, `supabase.co`; file `js/alpha.js` does not exist; `en` and `fr` JSON have no key starting `alpha.done.` and no `alpha.email`.
  - `no French in English pre-render of the test page`: `heroes-dawn-test.html` does not contain `Rejoignez` or `Installez`.

- [ ] **Step 2: Run the test file and confirm the new tests fail.**

- [ ] **Step 3: Implement the changes listed under Files.** The call-to-action block keeps the `.alpha-box frame reveal` look, with eyebrow, title, lead and one `btn--solid btn--alpha` button to the test page; no form, no script.

- [ ] **Step 4: Run `npm run build && node tools/test-closedtest.mjs && node tools/test-play.mjs && npm run check`** — all tests pass; check shows only the known protected-path problem; `grep -r "alpha-form\|alpha.js" --include=*.html --include=*.js --include=*.mjs .` finds nothing outside `docs/`.

- [ ] **Step 5: Commit** `feat: remplace le formulaire Alpha par la page de test ferme` (stage only this task's files).

### Task 3: Check in the browser

**Files:** none (verification only).

- [ ] **Step 1:** Serve the built site locally with the preview tool and open `heroes-dawn-test.html` in FR and EN: three steps visible, both buttons in the "opening soon" state, no console errors.
- [ ] **Step 2:** Open `heroes-dawn.html#alpha` and the home page: the call-to-action block shows and its button reaches the test page.
- [ ] **Step 3:** Set `TEST` to two sample `https://` values, rebuild, confirm both buttons become links that open in a new tab, then restore the empty values and rebuild.
- [ ] **Step 4:** Check the narrow mobile layout (375 px) of the test page.
- [ ] **Step 5:** Report results; do not commit this task. Pushing is a separate user request.
