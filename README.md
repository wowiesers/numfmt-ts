# numfmt-ts

A small TypeScript command-line tool for formatting numbers with fixed decimal places and comma thousands separators. It does not depend on the host locale, so `1234567.891` becomes the same string on every machine.

## What it does

- Accepts one decimal number per run.
- Groups the integer part with commas.
- Rounds to the requested number of decimal places using half-up rounding away from zero.
- Rejects scientific notation, empty input, and more than one positional argument.
- Handles negative values and negative zero without printing a stray minus sign.

## Usage

Run the CLI with Node 22 or newer:

```sh
node --experimental-strip-types src/cli.ts 1234567.891 --decimals 2
# 1,234,567.89
```

With the package script:

```sh
npm start -- 1234567.891 --decimals 2
```

Options:

- `-d, --decimals N` sets decimal places from 0 to 12. Default is 2.
- `-h, --help` prints usage.

## Edge cases

- `0.995` with two decimals rounds to `1.00`.
- `-0.001` with two decimals prints `0.00`.
- `1234.5` with zero decimals prints `1,235`.
- Inputs like `1e6` are rejected instead of guessed.
- Commas in the input are rejected so grouping is always produced by the formatter.

## Tests

```sh
npm test
```

The tests use `node:test` and cover grouping, rounding, carries, invalid input, and the CLI exit codes.
