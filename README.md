# QA portfolio

The portfolio site of Buğra Coşkuntuna and the Playwright tests that check it.

- Site: https://snny-cyber.github.io/qa-portfolio/
- [Latest test report](https://snny-cyber.github.io/qa-portfolio/reports/site/)
- [BDD report](https://snny-cyber.github.io/qa-portfolio/reports/bdd/) of the [carrier app project](https://github.com/SnnY-cyber/qa-automation-projects/tree/main/playwright-bdd)

`index.html` is a single file. Its fonts and drawings are inside it.

## Tests

| File | What it checks |
|---|---|
| `bug-hunt.spec.ts` | All 6 bugs in the bug hunt can be reproduced, and valid input isn't counted as a bug |
| `a11y.spec.ts` | axe scan for WCAG 2.2 AA, in both languages and both themes |
| `links.spec.ts` | In-page links, CV files and GitHub links |
| `language.spec.ts` | Every text exists in Turkish and English |
| `preferences.spec.ts` | Theme and animation settings |
| `smoke.spec.ts` | Section order, sideways scrolling, test results, 404 page |
| `demos.spec.ts`, `rack.spec.ts`, `visual-game.spec.ts`, `character.spec.ts` | Demos, games and the pixel character |

Each test runs at desktop and phone size. It also fails if the page throws a JavaScript error or one of its files doesn't load.

The bugs in the bug hunt are there on purpose. Fixing one makes its test fail.

## Run

Requires Node.js 20+ and Python 3.

```bash
npm install
npx playwright install chromium
npm test
npm run test:live   # tests the live site
```

GitHub Actions tests `index.html` on every push and the live site every morning, then publishes the site with both reports.
