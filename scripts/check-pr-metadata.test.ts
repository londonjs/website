import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const script = path.resolve('scripts/check-pr-metadata.sh');
let repo = '';

// Fixture commits are built with git plumbing (write-tree and commit-tree), which does not run
// commit hooks. The negative cases below are deliberately rule-breaking commits, and a machine's
// own commit-msg hook may refuse them. These commits live only in a throwaway repository with no
// remote and are deleted after the run; the real check is scripts/check-pr-metadata.sh in CI.
function commit(message: string, name: string, email: string): string {
  fs.appendFileSync(path.join(repo, 'file.txt'), `${message}\n`);
  const git = (args: string[], env: NodeJS.ProcessEnv = process.env) =>
    execFileSync('git', args, { cwd: repo, encoding: 'utf8', env }).trim();
  git(['add', 'file.txt']);
  const tree = git(['write-tree']);
  const parent = spawnSync('git', ['rev-parse', '--verify', '-q', 'HEAD'], {
    cwd: repo,
    encoding: 'utf8',
  }).stdout.trim();
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: name,
    GIT_AUTHOR_EMAIL: email,
    GIT_COMMITTER_NAME: name,
    GIT_COMMITTER_EMAIL: email,
  };
  const sha = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', message], env);
  git(['update-ref', 'HEAD', sha]);
  return sha;
}

function headSha(): string {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim();
}

// Each case checks only its own new commit: the range is the commit before it to the commit.
function check(message: string, name: string, email: string, title: string): number | null {
  const from = headSha();
  const to = commit(message, name, email);
  return spawnSync('bash', [script, from, to, title], { cwd: repo, encoding: 'utf8' }).status;
}

const bot = ['cowork-team-alpha[bot]', '285287185+cowork-team-alpha[bot]@users.noreply.github.com'];

beforeAll(() => {
  repo = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-metadata-'));
  execFileSync('git', ['init', '-q'], { cwd: repo });
  commit('Start', bot[0], bot[1]);
});

afterAll(() => {
  fs.rmSync(repo, { recursive: true, force: true });
});

describe('pull request metadata check', () => {
  it('passes clean bot commits with a [ST-n] title prefix', () => {
    expect(
      check(
        'Add event structured data to event pages',
        bot[0],
        bot[1],
        '[ST-717] Event pages carry event structured data'
      )
    ).toBe(0);
  });

  it('passes a community contributor', () => {
    expect(
      check('Fix a typo on the About page', 'A Contributor', 'someone@example.com', 'Fix a typo')
    ).toBe(0);
  });

  it('fails a machine-name author', () => {
    expect(
      check(
        'Fix the footer',
        'claude-code-mac-mini-alpha',
        'noreply@anthropic.com',
        'Fix the footer'
      )
    ).toBe(1);
  });

  it('fails a work-item ID in a commit message', () => {
    expect(check('Apply copy round 1 (ST-693)', bot[0], bot[1], 'Copy round 1')).toBe(1);
  });

  it('fails an AI co-author trailer', () => {
    expect(
      check('Tidy\n\nCo-Authored-By: Claude <noreply@anthropic.com>', bot[0], bot[1], 'Tidy')
    ).toBe(1);
  });

  it('fails a six-field attribution stamp', () => {
    expect(
      check(
        'Tidy\n\n[claude-code | executor | host | model | none | 2026-12-24T00:00:00Z]',
        bot[0],
        bot[1],
        'Tidy'
      )
    ).toBe(1);
  });

  it('fails a work-item ID in the title outside its prefix', () => {
    expect(check('Tidy the docs', bot[0], bot[1], 'Tidy the docs for ST-12')).toBe(1);
    expect(
      check('Tidy the docs again', bot[0], bot[1], '[ST-12] Tidy the docs, part of GL-68')
    ).toBe(1);
    expect(check('Tidy the docs once more', bot[0], bot[1], '[ST-12] Tidy the docs')).toBe(0);
  });
});
