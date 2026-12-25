// Writes reports/summary.json: test counts from the Playwright JSON reports and the last runs from GitHub.
// node scripts/report-summary.mjs <site results.json> <bdd results.json> <output>
import { readFileSync, writeFileSync } from 'node:fs';

const [siteFile, bddFile, output] = process.argv.slice(2);
const owner = 'SnnY-cyber';

function specs(suite) {
  return [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(specs)];
}

function read(file, groupsOf) {
  const { stats, suites } = JSON.parse(readFileSync(file, 'utf8'));
  const groups = new Map();
  for (const group of suites.flatMap(groupsOf)) {
    const tests = specs(group).flatMap((spec) => spec.tests).filter((test) => test.status !== 'skipped');
    const [passed, total] = groups.get(group.title) ?? [0, 0];
    groups.set(group.title, [passed + tests.filter((test) => test.status !== 'unexpected').length, total + tests.length]);
  }
  return {
    total: stats.expected + stats.flaky + stats.unexpected,
    passed: stats.expected + stats.flaky,
    failed: stats.unexpected,
    flaky: stats.flaky,
    ms: Math.round(stats.duration),
    at: stats.startTime,
    groups: [...groups].filter(([, [, total]]) => total).map(([name, [passed, total]]) => [name, passed, total]),
  };
}

async function runs(repo, workflow) {
  const headers = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow}/runs?branch=main&status=completed&per_page=20`, { headers });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${repo}`);
  const { workflow_runs } = await response.json();
  return workflow_runs.filter((run) => ['success', 'failure'].includes(run.conclusion)).slice(0, 7).map((run) => ({
    ok: run.conclusion === 'success',
    event: run.event,
    at: run.run_started_at,
    ms: new Date(run.updated_at) - new Date(run.run_started_at),
    url: run.html_url,
  }));
}

const summary = {
  site: { ...read(siteFile, (file) => [file]), runs: await runs('qa-portfolio', 'site-tests.yml') },
  bdd: { ...read(bddFile, (file) => file.suites), runs: await runs('qa-automation-projects', 'playwright-bdd.yml') },
};
writeFileSync(output, JSON.stringify(summary, null, 1) + '\n');
console.log(`site ${summary.site.passed}/${summary.site.total}, bdd ${summary.bdd.passed}/${summary.bdd.total}`);
