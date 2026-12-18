import { appendFileSync } from 'node:fs';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

interface Violation {
  rule: string;
  impact: string;
  nodes: number;
  group: 'page' | 'third-party';
}

interface Run {
  page: string;
  viewport: number;
  violations: Violation[];
}

function row(cells: (string | number)[]): string {
  return `| ${cells.map((c) => String(c).replace(/\\/g, '\\\\').replace(/\|/g, '\\|')).join(' | ')} |`;
}

function table(headers: string[], rows: (string | number)[][]): string {
  return [row(headers), row(headers.map(() => '---')), ...rows.map(row)].join('\n');
}

export default class A11yReporter implements Reporter {
  private runs: Run[] = [];
  private testsEnded = 0;

  printsToStdio(): boolean {
    return false;
  }

  onTestEnd(_test: TestCase, result: TestResult): void {
    this.testsEnded += 1;
    for (const attachment of result.attachments) {
      if (attachment.name !== 'axe-results' || !attachment.body) continue;
      this.runs.push(JSON.parse(attachment.body.toString('utf8')) as Run);
    }
  }

  onEnd(): void {
    if (this.testsEnded === 0) return;
    const runs = [...this.runs].sort(
      (a, b) => a.page.localeCompare(b.page) || a.viewport - b.viewport
    );
    const pages = new Set(runs.map((r) => r.page)).size;
    const all = runs.flatMap((r) =>
      r.violations.map((v) => ({ ...v, page: r.page, viewport: r.viewport }))
    );
    const own = all.filter((v) => v.group === 'page');
    const thirdParty = all.filter((v) => v.group === 'third-party');
    const nodeTotal = (list: typeof all) => list.reduce((sum, v) => sum + v.nodes, 0);
    const detail = (list: typeof all) =>
      list.map((v) => [v.page, v.viewport, v.rule, v.impact, v.nodes]);
    const detailHeaders = ['Page', 'Viewport', 'Rule', 'Impact', 'Nodes'];

    const lines = [
      '## Accessibility (axe) report',
      '',
      '### Per page',
      '',
      table(
        ['Page', 'Viewport', 'Violations', 'Nodes', 'Third-party violations'],
        runs.map((r) => {
          const mine = r.violations.filter((v) => v.group === 'page');
          const theirs = r.violations.filter((v) => v.group === 'third-party');
          return [r.page, r.viewport, mine.length, nodeTotal(mine as typeof all), theirs.length];
        })
      ),
      '',
      '### Violations',
      '',
      own.length > 0 ? table(detailHeaders, detail(own)) : 'None found.',
      '',
      '### Violations inside third-party frames (reported separately)',
      '',
      thirdParty.length > 0 ? table(detailHeaders, detail(thirdParty)) : 'None found.',
      '',
      `Totals: pages=${pages} runs=${runs.length} violations=${own.length} (nodes=${nodeTotal(own)}) third-party violations=${thirdParty.length} (nodes=${nodeTotal(thirdParty)})`,
      '',
    ];
    const markdown = lines.join('\n');

    console.log(markdown);
    console.log(
      `::notice title=a11y::pages=${pages} runs=${runs.length} violations=${own.length + thirdParty.length}`
    );

    const summaryFile = process.env.GITHUB_STEP_SUMMARY;
    if (summaryFile) appendFileSync(summaryFile, markdown + '\n');
  }
}
