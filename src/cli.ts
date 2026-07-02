#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { formatNumber, NumberFormatError, parseDecimals } from './formatter.ts';

const USAGE = `Usage: numfmt <number> [--decimals N]

Format a number with comma thousands separators and a fixed number of decimals.

Options:
  -d, --decimals N  Decimal places to show (0-12, default: 2)
  -h, --help        Show this help text
`;

export function main(argv: string[]): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        decimals: { type: 'string', short: 'd', default: '2' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'invalid arguments';
    console.error(`numfmt: ${message}`);
    return 2;
  }

  if (parsed.values.help) {
    process.stdout.write(USAGE);
    return 0;
  }

  if (parsed.positionals.length !== 1) {
    console.error('numfmt: expected exactly one number');
    return 2;
  }

  try {
    const decimals = parseDecimals(String(parsed.values.decimals));
    const output = formatNumber(parsed.positionals[0], { decimals });
    console.log(output);
    return 0;
  } catch (error) {
    if (error instanceof NumberFormatError) {
      console.error(`numfmt: ${error.message}`);
      return 1;
    }
    throw error;
  }
}

const isDirectRun = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  process.exitCode = main(process.argv.slice(2));
}
