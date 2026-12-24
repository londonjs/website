import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const script = path.resolve('scripts/check-pr-metadata.sh');
let repo = '';

function commit(message: string, name: string, email: string): string {
  fs.appendFileSync(path.join(repo, 'file.txt'), `${message}\n`);
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
  git('add', 'file.txt');
  git('-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '-q', '-m', message);
  return git('rev-parse', 'HEAD');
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
