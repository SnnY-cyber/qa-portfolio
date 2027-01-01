# QA portfolio

My portfolio site and the Playwright tests I wrote for it.

- Site: https://www.bugracoskuntuna.com/
- [Latest test report](https://www.bugracoskuntuna.com/reports/site/)
- [BDD report](https://www.bugracoskuntuna.com/reports/bdd/) of the [carrier app project](https://github.com/SnnY-cyber/qa-automation-projects/tree/main/playwright-bdd)

The whole site is one file, `index.html`, with the fonts and drawings inside it.

## Tests

| File | What it checks |
|---|---|
| `bug-hunt.spec.ts` | All 6 bugs in the bug hunt can be reproduced, and valid input isn't counted as a bug |
| `a11y.spec.ts` | axe scan for WCAG 2.2 AA, in both languages and both themes |
| `links.spec.ts` | In-page links, CV files and GitHub links |
| `language.spec.ts` | Every text exists in Turkish and English |
| `preferences.spec.ts` | Theme and animation settings |
| `smoke.spec.ts` | Section order, sideways scrolling, 404 page |
| `projects.spec.ts` | Every project opens, its window has content and follows the theme |
| `scene.spec.ts` | Clicking Atakule recolours its lights and nothing else |
| `visitors.spec.ts` | The visitor counter loads for visitors and not for automated browsers |
| `demos.spec.ts`, `rack.spec.ts`, `visual-game.spec.ts`, `character.spec.ts` | Demos, games and the pixel character |

Every test runs at desktop and phone size, and fails if there is a JavaScript error or a file doesn't load.

I left the bug hunt's bugs in on purpose. If one gets fixed, its test fails.

## Run

Requires Node.js 20+ and Python 3.

```bash
npm install
npx playwright install chromium
npm test
npm run test:live   # tests the live site
```

GitHub Actions runs the tests on every push, and on the live site every morning. Then it publishes the site with both reports.
