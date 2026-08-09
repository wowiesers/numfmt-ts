import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function runCli(args: string[]) {
  return spawnSync(
    process.execPath,
    ['--experimental-strip-types', join(root, 'src/cli.ts'), ...args],
    { encoding: 'utf8' },
  );
}

test('formats a number through the cli', () => {
  const result = runCli(['1234567.891', '--decimals', '2']);
  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), '1,234,567.89');
});

test('reports invalid decimals with exit code 1', () => {
  const result = runCli(['12.3', '--decimals', '2.5']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /whole number/);
});

test('reports missing input with exit code 2', () => {
  const result = runCli([]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /exactly one number/);
});
